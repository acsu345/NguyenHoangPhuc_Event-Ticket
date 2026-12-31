package com.bbticket.service.impl;

import com.bbticket.config.GeminiConfig;
import com.bbticket.dto.request.AiEmailRequest;
import com.bbticket.dto.response.AiEmailResponse;
import com.bbticket.dto.response.AiFeedbackSummaryResponse;
import com.bbticket.entity.Event;
import com.bbticket.entity.SurveyFeedback;
import com.bbticket.exception.ResourceNotFoundException;
import com.bbticket.repository.EventRepository;
import com.bbticket.repository.SurveyFeedbackRepository;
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
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Slf4j
@Service
@RequiredArgsConstructor
public class GeminiAiServiceImpl implements GeminiAiService {

    private static final DateTimeFormatter EVENT_TIME_FMT = DateTimeFormatter.ofPattern("HH:mm 'ngày' dd/MM/yyyy");

    private final EventRepository eventRepository;
    private final SurveyFeedbackRepository surveyFeedbackRepository;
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

    @Override
    @Transactional(readOnly = true)
    public AiFeedbackSummaryResponse summarizeEventFeedback(Long eventId) {
        Event event = eventRepository.findWithDetailsById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sự kiện"));

        List<SurveyFeedback> feedbacks = surveyFeedbackRepository.findByEventIdOrderBySubmittedAtDesc(eventId);
        int totalResponses = feedbacks.size();

        if (totalResponses == 0) {
            return AiFeedbackSummaryResponse.builder()
                    .eventId(eventId)
                    .totalResponses(0)
                    .averageRating(0.0)
                    .returnRatePercent(0)
                    .highlights(List.of("Chưa có phản hồi khảo sát nào cho sự kiện \"" + event.getTitle() + "\""))
                    .improvements(List.of("Chưa đủ dữ liệu để phân tích điểm cần cải thiện"))
                    .recommendations(List.of("Gửi link khảo sát tới người tham dự sau khi check-in sự kiện"))
                    .usedFallback(true)
                    .build();
        }

        double avg = feedbacks.stream().mapToInt(SurveyFeedback::getRating).average().orElse(0.0);
        double averageRating = Math.round(avg * 10.0) / 10.0;
        long satisfiedCount = feedbacks.stream().filter(f -> f.getRating() >= 4).count();
        int returnRatePercent = (int) Math.round((satisfiedCount * 100.0) / totalResponses);

        if (!StringUtils.hasText(geminiConfig.getApiKey())) {
            log.info("GEMINI_API_KEY chưa cấu hình, tổng hợp báo cáo khảo sát bằng bộ phân tích nội bộ.");
            return buildFeedbackFallback(event, feedbacks, totalResponses, averageRating, returnRatePercent);
        }

        try {
            String prompt = buildFeedbackSummaryPrompt(event, feedbacks, totalResponses, averageRating);
            Map<String, Object> payload = Map.of(
                    "contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))),
                    "generationConfig", Map.of(
                            "temperature", 0.4,
                            "responseMimeType", "application/json",
                            "responseSchema", Map.of(
                                    "type", "OBJECT",
                                    "properties", Map.of(
                                            "highlights", Map.of("type", "ARRAY", "items", Map.of("type", "STRING")),
                                            "improvements", Map.of("type", "ARRAY", "items", Map.of("type", "STRING")),
                                            "recommendations", Map.of("type", "ARRAY", "items", Map.of("type", "STRING"))
                                    ),
                                    "required", List.of("highlights", "improvements", "recommendations")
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

            return parseGeminiFeedbackJson(
                    rawResponse, event, feedbacks, totalResponses, averageRating, returnRatePercent
            );
        } catch (Exception ex) {
            log.warn("Gọi Gemini API tóm tắt khảo sát gặp sự cố ({}), dùng fallback.", ex.getMessage());
            return buildFeedbackFallback(event, feedbacks, totalResponses, averageRating, returnRatePercent);
        }
    }

    private String buildFeedbackSummaryPrompt(
            Event event,
            List<SurveyFeedback> feedbacks,
            int totalResponses,
            double averageRating
    ) {
        StringBuilder sb = new StringBuilder();
        int limit = Math.min(feedbacks.size(), 50);
        for (int i = 0; i < limit; i++) {
            SurveyFeedback fb = feedbacks.get(i);
            sb.append(String.format("- [%d/5 sao] %s%n", fb.getRating(), fb.getComment()));
        }

        return """
                Bạn là trợ lý phân tích chất lượng sự kiện của nền tảng 1Zone / BBTicket.
                Hãy phân tích các phản hồi khảo sát sau sự kiện "%s" (%d phản hồi, điểm trung bình %.1f/5.0)
                và trả về JSON tiếng Việt súc tích gồm:
                - "highlights": 3 điểm nổi bật được khách tham dự khen nhiều nhất
                - "improvements": 3 vấn đề tồn đọng hoặc trải nghiệm cần cải thiện
                - "recommendations": 3 đề xuất hành động cụ thể cho Ban tổ chức ở lần tổ chức tiếp theo

                Danh sách phản hồi:
                %s
                """.formatted(event.getTitle(), totalResponses, averageRating, sb.toString());
    }

    private AiFeedbackSummaryResponse parseGeminiFeedbackJson(
            String rawResponse,
            Event event,
            List<SurveyFeedback> feedbacks,
            int totalResponses,
            double averageRating,
            int returnRatePercent
    ) {
        try {
            JsonNode root = objectMapper.readTree(rawResponse);
            String jsonText = root.path("candidates").path(0)
                    .path("content").path("parts").path(0)
                    .path("text").asText();

            if (!StringUtils.hasText(jsonText)) {
                return buildFeedbackFallback(event, feedbacks, totalResponses, averageRating, returnRatePercent);
            }

            JsonNode parsed = objectMapper.readTree(jsonText);
            List<String> highlights = readStringArray(parsed.path("highlights"));
            List<String> improvements = readStringArray(parsed.path("improvements"));
            List<String> recommendations = readStringArray(parsed.path("recommendations"));

            if (highlights.isEmpty() || improvements.isEmpty() || recommendations.isEmpty()) {
                return buildFeedbackFallback(event, feedbacks, totalResponses, averageRating, returnRatePercent);
            }

            return AiFeedbackSummaryResponse.builder()
                    .eventId(event.getId())
                    .totalResponses(totalResponses)
                    .averageRating(averageRating)
                    .returnRatePercent(returnRatePercent)
                    .highlights(highlights)
                    .improvements(improvements)
                    .recommendations(recommendations)
                    .usedFallback(false)
                    .build();
        } catch (Exception ex) {
            log.warn("Không parse được JSON tóm tắt khảo sát từ Gemini: {}", ex.getMessage());
            return buildFeedbackFallback(event, feedbacks, totalResponses, averageRating, returnRatePercent);
        }
    }

    private List<String> readStringArray(JsonNode node) {
        List<String> result = new ArrayList<>();
        if (node != null && node.isArray()) {
            for (JsonNode item : node) {
                String text = item.asText("").trim();
                if (StringUtils.hasText(text)) {
                    result.add(text);
                }
            }
        }
        return result;
    }

    private AiFeedbackSummaryResponse buildFeedbackFallback(
            Event event,
            List<SurveyFeedback> feedbacks,
            int totalResponses,
            double averageRating,
            int returnRatePercent
    ) {
        Set<String> highlights = new LinkedHashSet<>();
        Set<String> improvements = new LinkedHashSet<>();

        for (SurveyFeedback fb : feedbacks) {
            String snippet = fb.getComment().trim();
            if (snippet.length() > 90) {
                snippet = snippet.substring(0, 87) + "...";
            }
            if (fb.getRating() >= 4 && highlights.size() < 3) {
                highlights.add(snippet);
            } else if (fb.getRating() <= 3 && improvements.size() < 3) {
                improvements.add(snippet);
            }
        }

        if (highlights.isEmpty()) {
            highlights.add("Check-in vé QR thuận tiện cho người tham dự tại \"" + event.getTitle() + "\"");
        }
        if (improvements.isEmpty()) {
            improvements.add("Tiếp tục tối ưu điều phối khu vực check-in và lịch trình hỏi đáp");
        }

        List<String> recommendations = List.of(
                "Duy trì quy trình quét vé QR 1 chạm và gửi nhắc lịch trước 24 giờ",
                "Bố trí thêm biển chỉ dẫn khu vực check-in và hỗ trợ tại cổng chính",
                "Theo dõi thêm góp ý chi tiết theo từng hạng vé để nâng cao tỷ lệ hài lòng (" + returnRatePercent + "%)"
        );

        return AiFeedbackSummaryResponse.builder()
                .eventId(event.getId())
                .totalResponses(totalResponses)
                .averageRating(averageRating)
                .returnRatePercent(returnRatePercent)
                .highlights(new ArrayList<>(highlights))
                .improvements(new ArrayList<>(improvements))
                .recommendations(recommendations)
                .usedFallback(true)
                .build();
    }
}
