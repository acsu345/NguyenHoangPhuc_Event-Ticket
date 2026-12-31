package com.bbticket.service;

import com.bbticket.dto.request.SurveyRequest;
import com.bbticket.dto.response.SurveyItemResponse;

import java.util.List;

public interface SurveyService {

    SurveyItemResponse submitSurvey(Long userId, SurveyRequest request);

    List<SurveyItemResponse> getEventSurveys(Long actorId, Long eventId);
}
