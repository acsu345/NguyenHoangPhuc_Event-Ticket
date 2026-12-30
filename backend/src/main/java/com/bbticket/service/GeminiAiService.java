package com.bbticket.service;

import com.bbticket.dto.request.AiEmailRequest;
import com.bbticket.dto.response.AiEmailResponse;

public interface GeminiAiService {

    AiEmailResponse composeInvitationEmail(AiEmailRequest request);
}
