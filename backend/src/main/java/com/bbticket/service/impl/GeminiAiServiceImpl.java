package com.bbticket.service.impl;

import com.bbticket.config.GeminiConfig;
import com.bbticket.dto.request.AiEmailRequest;
import com.bbticket.dto.response.AiEmailResponse;
import com.bbticket.entity.Event;
import com.bbticket.exception.ResourceNotFoundException;
import com.bbticket.repository.EventRepository;
import com.bbticket.service.GeminiAiService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClient;

import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class GeminiAiServiceImpl implements GeminiAiService {

    private static final DateTimeFormatter EVENT_TIME_FMT = DateTimeFormatter.ofPattern("HH:mm 'ngày' dd/MM/yyyy");

    private final EventRepository eventRepository;
    private final GeminiConfig geminiConfig;
    private final RestClient geminiRestClient;
    private final ObjectMapper objectMapper;

    @Override
    @Transactional(readOnly = true)
    public AiEmailResponse composeInvitationEmail(AiEmailRequest request) {
        Event event = eventRepository.findWithDetailsById(request.getEventId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sự kiện"));

        if (!StringUtils.hasText(geminiConfig.getApiKey())) {
            log.info("GEMINI_API_KEY chưa cấu hình, dùng mẫu email thông minh theo ngữ cảnh.");
            return buildContextualFallback(event, request);
        }

        try {
            String prompt = buildInvitationPrompt(event, request);
            Map<String, Object> payload = Map.of(
                    "contents", List.of(
                            Map.of("parts", List.of(Map.of("text", prompt)))
                    ),
                    "generationConfig", Map.of(
                            "temperature", 0.7,
                            "responseMimeType", "application/json",
                            "responseSchema", Map.of(
                                    "type", "OBJECT",
                                    "properties", Map.of(
                                            "subject", Map.of("type", "STRING"),
                                            "body", Map.of("type", "STRING")
                                    ),
                                    "required", List.of("subject", "body")
                            )
                    )
            );

            String rawResponse = geminiRestClient.post()
                    .uri("/v1beta/models/{model}:generateContent?key={key}",
                            geminiConfig.getModel(), geminiConfig.getApiKey())
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(payload)
                    .retrieve()
                    .body(String.class);

            return parseGeminiEmailJson(rawResponse, event, request);
        } catch (Exception ex) {
            log.warn("Gọi Gemini API gặp sự cố ({}), chuyển sang fallback thông minh.", ex.getMessage());
            return buildContextualFallback(event, request);
        }
    }

    private AiEmailResponse parseGeminiEmailJson(String rawResponse, Event event, AiEmailRequest request) {
        try {
            JsonNode root = objectMapper.readTree(rawResponse);
            String jsonText = root.path("candidates").path(0)
                    .path("content").path("parts").path(0)
                    .path("text").asText();

            if (!StringUtils.hasText(jsonText)) {
                return buildContextualFallback(event, request);
            }

            JsonNode parsed = objectMapper.readTree(jsonText);
            String subject = parsed.path("subject").asText();
            String body = parsed.path("body").asText();

            if (!StringUtils.hasText(subject) || !StringUtils.hasText(body)) {
                return buildContextualFallback(event, request);
            }

            return AiEmailResponse.builder()
                    .subject(subject.trim())
                    .body(body.trim())
                    .usedFallback(false)
                    .build();
        } catch (Exception ex) {
            log.warn("Không parse được JSON từ Gemini: {}", ex.getMessage());
            return buildContextualFallback(event, request);
        }
    }

    private String buildInvitationPrompt(Event event, AiEmailRequest request) {
        String recipient = StringUtils.hasText(request.getRecipientName())
                ? request.getRecipientName().trim()
                : "Quý khách";
        String purposeText = "REMINDER".equalsIgnoreCase(request.getPurpose())
                ? "Email nhắc lịch sự kiện (nhắc chuẩn bị vé QR check-in và thời gian có mặt)"
                : "Email mời tham dự sự kiện";
        String startText = event.getStartTime() != null ? event.getStartTime().format(EVENT_TIME_FMT) : "";

        return """
                Bạn là trợ lý marketing sự kiện chuyên nghiệp của nền tảng 1Zone / BBTicket.
                Hãy viết một %s bằng tiếng Việt tự nhiên, chuẩn ngữ cảnh và súc tích.

                Thông tin sự kiện:
                - Tên sự kiện: %s
                - Danh mục: %s
                - Thời gian bắt đầu: %s
                - Địa điểm: %s (%s)
                - Mô tả: %s

                Thông tin người nhận:
                - Tên người nhận: %s
                - Nhóm / vai trò khách mời: %s
                - Giọng điệu yêu cầu: %s

                Yêu cầu:
                - Tiêu đề (subject) hấp dẫn, rõ ràng tên sự kiện.
                - Nội dung (body) cá nhân hóa theo đúng vai trò khách mời và giọng điệu, nhắc tới trải nghiệm vé điện tử QR check-in nhanh chóng.
                - Trả về đúng JSON gồm 2 trường "subject" và "body".
                """.formatted(
                purposeText,
                event.getTitle(),
                event.getCategory().getName(),
                startText,
                event.getLocation(),
                event.getAddress(),
                event.getDescription(),
                recipient,
                request.getGuestSegment(),
                request.getTone()
        );
    }

    private AiEmailResponse buildContextualFallback(Event event, AiEmailRequest request) {
        String name = StringUtils.hasText(request.getRecipientName())
                ? request.getRecipientName().trim()
                : "Minh Anh";
        String startText = event.getStartTime() != null
                ? event.getStartTime().format(EVENT_TIME_FMT)
                : "sắp tới";
        boolean isReminder = "REMINDER".equalsIgnoreCase(request.getPurpose());
        String tone = request.getTone() != null ? request.getTone().trim() : "Thân thiện";

        if (isReminder) {
            String subject = "[Nhắc lịch] " + event.getTitle() + " diễn ra vào " + startText;
            String body = String.format(
                    "Chào %s,%n%nChỉ còn ít thời gian nữa là %s (%s) sẽ chính thức bắt đầu lúc %s tại %s (%s).%n%n"
                            + "Dành riêng cho nhóm %s: bạn vui lòng mở sẵn vé điện tử QR trong mục \"Vé của tôi\" để check-in siêu tốc tại cổng.%n%nHẹn gặp bạn tại sự kiện!",
                    name, event.getTitle(), event.getCategory().getName(), startText,
                    event.getLocation(), event.getAddress(), request.getGuestSegment()
            );
            return AiEmailResponse.builder().subject(subject).body(body).usedFallback(true).build();
        }

        if ("Trang trọng".equalsIgnoreCase(tone)) {
            return AiEmailResponse.builder()
                    .subject("[1Zone] Trân trọng kính mời tham dự " + event.getTitle())
                    .body(String.format(
                            "Kính gửi %s,%n%nBan tổ chức %s trân trọng kính mời Quý khách (%s) tham dự sự kiện \"%s\" diễn ra vào %s tại %s (%s).%n%n"
                                    + "Quý khách có thể đăng ký vé trực tuyến và nhận mã QR check-in tức thì trên hệ thống 1Zone.%n%nTrân trọng.",
                            name, event.getOrganizer().getFullName(), request.getGuestSegment(),
                            event.getTitle(), startText, event.getLocation(), event.getAddress()
                    ))
                    .usedFallback(true)
                    .build();
        }

        if ("Sôi nổi".equalsIgnoreCase(tone)) {
            return AiEmailResponse.builder()
                    .subject("🔥 " + name + " ơi, đừng bỏ lỡ " + event.getTitle() + "!")
                    .body(String.format(
                            "%s ơi, sẵn sàng bùng nổ cùng \"%s\" chưa?%n%nDành riêng cho %s: sự kiện sẽ diễn ra vào %s tại %s. "
                                    + "Đặt vé ngay hôm nay để nhận vé điện tử QR check-in chỉ trong 1,4 giây nhé!",
                            name, event.getTitle(), request.getGuestSegment(), startText, event.getLocation()
                    ))
                    .usedFallback(true)
                    .build();
        }

        return AiEmailResponse.builder()
                .subject("Lời mời đặc biệt từ 1Zone: " + event.getTitle())
                .body(String.format(
                        "Chào %s,%n%nLà thành viên thuộc nhóm %s, chúng tôi thân mời bạn tham dự \"%s\" vào %s tại %s (%s).%n%n"
                                + "Đặt vé chỉ trong 1 chạm và nhận ngay mã QR check-in tiện lợi. Hẹn gặp bạn tại sự kiện!",
                        name, request.getGuestSegment(), event.getTitle(), startText,
                        event.getLocation(), event.getAddress()
                ))
                .usedFallback(true)
                .build();
    }
}
