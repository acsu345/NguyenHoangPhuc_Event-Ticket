package com.bbticket.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AiFeedbackSummaryResponse {

    private Long eventId;
    private int totalResponses;
    private double averageRating;
    private int returnRatePercent;
    private List<String> highlights;
    private List<String> improvements;
    private List<String> recommendations;
    private boolean usedFallback;
}
