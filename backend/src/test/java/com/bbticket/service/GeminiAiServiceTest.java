package com.bbticket.service;

import com.bbticket.config.GeminiConfig;
import com.bbticket.dto.request.AiEmailRequest;
import com.bbticket.dto.response.AiEmailResponse;
import com.bbticket.entity.Category;
import com.bbticket.entity.Event;
import com.bbticket.entity.User;
import com.bbticket.entity.enums.EventStatus;
import com.bbticket.entity.enums.Role;
import com.bbticket.repository.EventRepository;
import com.bbticket.service.impl.GeminiAiServiceImpl;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.client.RestClient;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class GeminiAiServiceTest {

    @Mock
    private EventRepository eventRepository;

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
}
