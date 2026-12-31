package com.bbticket.service;

import com.bbticket.config.GeminiConfig;
import com.bbticket.dto.request.AiEmailRequest;
import com.bbticket.dto.response.AiEmailResponse;
import com.bbticket.dto.response.AiFeedbackSummaryResponse;
import com.bbticket.entity.Category;
import com.bbticket.entity.Event;
import com.bbticket.entity.SurveyFeedback;
import com.bbticket.entity.User;
import com.bbticket.entity.enums.EventStatus;
import com.bbticket.entity.enums.Role;
import com.bbticket.repository.EventRepository;
import com.bbticket.repository.SurveyFeedbackRepository;
import com.bbticket.service.impl.GeminiAiServiceImpl;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.client.RestClient;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class GeminiAiServiceTest {

    @Mock
    private EventRepository eventRepository;

    @Mock
    private SurveyFeedbackRepository surveyFeedbackRepository;

    private Event sampleEvent() {
        return Event.builder()
                .id(2L)
                .title("Vietnam AI & Product Summit 2026")
                .description("Hội nghị AI & sản phẩm công nghệ")
                .location("GEM Center, TP.HCM")
                .address("08 Nguyễn Bỉnh Khiêm, Quận 1")
                .startTime(LocalDateTime.of(2026, 8, 21, 8, 30))
                .endTime(LocalDateTime.of(2026, 8, 21, 17, 30))
                .category(Category.builder().id(3L).name("Công nghệ").slug("cong-nghe").build())
                .organizer(User.builder().id(2L).fullName("1Zone Tech").role(Role.ORGANIZER).build())
                .status(EventStatus.APPROVED)
                .build();
    }

    @Test
    void composeInvitationEmail_whenApiKeyMissing_returnsContextualVietnameseFallback() {
        GeminiConfig config = new GeminiConfig();
        config.setApiKey("");
        GeminiAiServiceImpl service = new GeminiAiServiceImpl(
                eventRepository,
                surveyFeedbackRepository,
                config,
                RestClient.builder().build(),
                new ObjectMapper()
        );

        when(eventRepository.findWithDetailsById(2L)).thenReturn(Optional.of(sampleEvent()));

        AiEmailResponse res = service.composeInvitationEmail(
                AiEmailRequest.builder()
                        .eventId(2L)
                        .guestSegment("Khách VIP đã tham dự")
                        .tone("Trang trọng")
                        .recipientName("Nguyễn Minh Anh")
                        .purpose("INVITATION")
                        .build()
        );

        assertThat(res.isUsedFallback()).isTrue();
        assertThat(res.getSubject()).contains("Vietnam AI & Product Summit 2026");
        assertThat(res.getBody()).contains("Nguyễn Minh Anh").contains("GEM Center");
    }

    @Test
    void composeInvitationEmail_reminderPurpose_returnsScheduleReminder() {
        GeminiConfig config = new GeminiConfig();
        config.setApiKey("");
        GeminiAiServiceImpl service = new GeminiAiServiceImpl(
                eventRepository,
                surveyFeedbackRepository,
                config,
                RestClient.builder().build(),
                new ObjectMapper()
        );

        when(eventRepository.findWithDetailsById(2L)).thenReturn(Optional.of(sampleEvent()));

        AiEmailResponse res = service.composeInvitationEmail(
                AiEmailRequest.builder()
                        .eventId(2L)
                        .guestSegment("Khách mua vé Early Bird")
                        .tone("Thân thiện")
                        .recipientName("Quốc Bảo")
                        .purpose("REMINDER")
                        .build()
        );

        assertThat(res.getSubject()).contains("Nhắc lịch");
        assertThat(res.getBody()).contains("Quốc Bảo").contains("Vé của tôi");
    }

    @Test
    void summarizeEventFeedback_withFeedbacksAndNoApiKey_returnsStructuredStatsAndFallbackInsights() {
        GeminiConfig config = new GeminiConfig();
        config.setApiKey("");
        GeminiAiServiceImpl service = new GeminiAiServiceImpl(
                eventRepository,
                surveyFeedbackRepository,
                config,
                RestClient.builder().build(),
                new ObjectMapper()
        );

        Event ev = sampleEvent();
        when(eventRepository.findWithDetailsById(2L)).thenReturn(Optional.of(ev));
        when(surveyFeedbackRepository.findByEventIdOrderBySubmittedAtDesc(2L)).thenReturn(List.of(
                SurveyFeedback.builder().id(1L).event(ev).rating((short) 5)
                        .comment("Check-in QR siêu nhanh, âm thanh tốt").build(),
                SurveyFeedback.builder().id(2L).event(ev).rating((short) 4)
                        .comment("Diễn giả chia sẻ thực tế").build(),
                SurveyFeedback.builder().id(3L).event(ev).rating((short) 3)
                        .comment("Bãi giữ xe hơi đông lúc đầu giờ").build()
        ));

        AiFeedbackSummaryResponse summary = service.summarizeEventFeedback(2L);

        assertThat(summary.getEventId()).isEqualTo(2L);
        assertThat(summary.getTotalResponses()).isEqualTo(3);
        assertThat(summary.getAverageRating()).isEqualTo(4.0);
        assertThat(summary.getReturnRatePercent()).isEqualTo(67);
        assertThat(summary.getHighlights()).isNotEmpty();
        assertThat(summary.getImprovements()).contains("Bãi giữ xe hơi đông lúc đầu giờ");
        assertThat(summary.getRecommendations()).isNotEmpty();
        assertThat(summary.isUsedFallback()).isTrue();
    }

    @Test
    void summarizeEventFeedback_whenEmpty_returnsZeroCountsSafely() {
        GeminiConfig config = new GeminiConfig();
        config.setApiKey("");
        GeminiAiServiceImpl service = new GeminiAiServiceImpl(
                eventRepository,
                surveyFeedbackRepository,
                config,
                RestClient.builder().build(),
                new ObjectMapper()
        );

        when(eventRepository.findWithDetailsById(2L)).thenReturn(Optional.of(sampleEvent()));
        when(surveyFeedbackRepository.findByEventIdOrderBySubmittedAtDesc(2L)).thenReturn(List.of());

        AiFeedbackSummaryResponse summary = service.summarizeEventFeedback(2L);

        assertThat(summary.getTotalResponses()).isZero();
        assertThat(summary.getAverageRating()).isZero();
        assertThat(summary.isUsedFallback()).isTrue();
    }
}
