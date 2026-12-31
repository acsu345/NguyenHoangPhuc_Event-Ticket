package com.bbticket.dto.response;

import com.bbticket.entity.SurveyFeedback;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SurveyItemResponse {

    private Long id;
    private Long eventId;
    private String userName;
    private int rating;
    private String comment;
    private LocalDateTime submittedAt;

    public static SurveyItemResponse from(SurveyFeedback feedback) {
        return SurveyItemResponse.builder()
                .id(feedback.getId())
                .eventId(feedback.getEvent().getId())
                .userName(feedback.getUser().getFullName())
                .rating(feedback.getRating())
                .comment(feedback.getComment())
                .submittedAt(feedback.getSubmittedAt())
                .build();
    }
}
