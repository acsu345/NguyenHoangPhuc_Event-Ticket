package com.bbticket.repository;

import com.bbticket.entity.SurveyFeedback;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SurveyFeedbackRepository extends JpaRepository<SurveyFeedback, Long> {

    @EntityGraph(attributePaths = {"user", "event"})
    List<SurveyFeedback> findByEventIdOrderBySubmittedAtDesc(Long eventId);

    Optional<SurveyFeedback> findByEventIdAndUserId(Long eventId, Long userId);

    long countByEventId(Long eventId);
}
