package com.bbticket.service;

import com.bbticket.dto.request.AiEmailRequest;
import com.bbticket.dto.response.AiEmailResponse;
import com.bbticket.dto.response.AiFeedbackSummaryResponse;

public interface GeminiAiService {

    AiEmailResponse composeInvitationEmail(AiEmailRequest request);

    AiFeedbackSummaryResponse summarizeEventFeedback(Long eventId);
}
