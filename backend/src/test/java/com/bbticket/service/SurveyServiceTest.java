package com.bbticket.service;

import com.bbticket.dto.request.SurveyRequest;
import com.bbticket.dto.response.SurveyItemResponse;
import com.bbticket.entity.Event;
import com.bbticket.entity.SurveyFeedback;
import com.bbticket.entity.User;
import com.bbticket.entity.enums.Role;
import com.bbticket.exception.UnauthorizedException;
import com.bbticket.repository.EventRepository;
import com.bbticket.repository.SurveyFeedbackRepository;
import com.bbticket.repository.UserRepository;
import com.bbticket.service.impl.SurveyServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SurveyServiceTest {

    @Mock
    private SurveyFeedbackRepository surveyFeedbackRepository;

    @Mock
    private EventRepository eventRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private SurveyServiceImpl surveyService;

    @Test
    void submitSurvey_newFeedback_savesAndReturnsDto() {
        User attendee = User.builder().id(3L).fullName("Minh Anh").role(Role.ATTENDEE).build();
        User organizer = User.builder().id(2L).fullName("Organizer").role(Role.ORGANIZER).build();
        Event event = Event.builder().id(1L).title("AI Summit").organizer(organizer).build();

        when(userRepository.findById(3L)).thenReturn(Optional.of(attendee));
        when(eventRepository.findWithDetailsById(1L)).thenReturn(Optional.of(event));
        when(surveyFeedbackRepository.findByEventIdAndUserId(1L, 3L)).thenReturn(Optional.empty());
        when(surveyFeedbackRepository.save(any(SurveyFeedback.class))).thenAnswer(inv -> {
            SurveyFeedback fb = inv.getArgument(0);
            fb.setId(10L);
            fb.setSubmittedAt(LocalDateTime.now());
            return fb;
        });

        SurveyItemResponse res = surveyService.submitSurvey(3L, SurveyRequest.builder()
                .eventId(1L)
                .rating(5)
                .comment("Rất hài lòng với phần check-in QR")
                .build());

        assertThat(res.getId()).isEqualTo(10L);
        assertThat(res.getRating()).isEqualTo(5);
        assertThat(res.getUserName()).isEqualTo("Minh Anh");
    }

    @Test
    void getEventSurveys_nonOwnerAttendee_throwsUnauthorized() {
        User organizer = User.builder().id(2L).role(Role.ORGANIZER).build();
        User outsider = User.builder().id(99L).role(Role.ATTENDEE).build();
        Event event = Event.builder().id(1L).organizer(organizer).build();

        when(eventRepository.findWithDetailsById(1L)).thenReturn(Optional.of(event));
        when(userRepository.findById(99L)).thenReturn(Optional.of(outsider));

        assertThatThrownBy(() -> surveyService.getEventSurveys(99L, 1L))
                .isInstanceOf(UnauthorizedException.class);
    }
}
