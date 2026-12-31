package com.bbticket.service.impl;

import com.bbticket.dto.request.SurveyRequest;
import com.bbticket.dto.response.SurveyItemResponse;
import com.bbticket.entity.Event;
import com.bbticket.entity.SurveyFeedback;
import com.bbticket.entity.User;
import com.bbticket.entity.enums.Role;
import com.bbticket.exception.ResourceNotFoundException;
import com.bbticket.exception.UnauthorizedException;
import com.bbticket.repository.EventRepository;
import com.bbticket.repository.SurveyFeedbackRepository;
import com.bbticket.repository.UserRepository;
import com.bbticket.service.SurveyService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SurveyServiceImpl implements SurveyService {

    private final SurveyFeedbackRepository surveyFeedbackRepository;
    private final EventRepository eventRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public SurveyItemResponse submitSurvey(Long userId, SurveyRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản người dùng"));
        Event event = eventRepository.findWithDetailsById(request.getEventId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sự kiện"));

        SurveyFeedback feedback = surveyFeedbackRepository
                .findByEventIdAndUserId(event.getId(), user.getId())
                .orElseGet(() -> SurveyFeedback.builder()
                        .event(event)
                        .user(user)
                        .build());

        feedback.setRating(request.getRating().shortValue());
        feedback.setComment(request.getComment().trim());
        feedback.setSubmittedAt(LocalDateTime.now());

        SurveyFeedback saved = surveyFeedbackRepository.save(feedback);
        return SurveyItemResponse.from(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SurveyItemResponse> getEventSurveys(Long actorId, Long eventId) {
        Event event = eventRepository.findWithDetailsById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sự kiện"));
        User actor = userRepository.findById(actorId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản"));

        if (!event.getOrganizer().getId().equals(actorId) && actor.getRole() != Role.ADMIN) {
            throw new UnauthorizedException("Bạn không có quyền xem phản hồi khảo sát của sự kiện này");
        }

        return surveyFeedbackRepository.findByEventIdOrderBySubmittedAtDesc(eventId)
                .stream()
                .map(SurveyItemResponse::from)
                .toList();
    }
}
