package com.bbticket.controller;

import com.bbticket.dto.request.AiEmailRequest;
import com.bbticket.dto.response.AiEmailResponse;
import com.bbticket.exception.GlobalExceptionHandler;
import com.bbticket.security.CustomUserDetailsService;
import com.bbticket.security.JwtTokenProvider;
import com.bbticket.service.GeminiAiService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = AiAssistantController.class)
@AutoConfigureMockMvc(addFilters = false)
@Import(GlobalExceptionHandler.class)
class AiAssistantControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private GeminiAiService geminiAiService;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @MockBean
    private CustomUserDetailsService customUserDetailsService;

    @Test
    void composeInvitation_validRequest_returnsStructuredEmail() throws Exception {
        AiEmailRequest req = AiEmailRequest.builder()
                .eventId(2L)
                .guestSegment("Khách VIP đã tham dự")
                .tone("Thân thiện")
                .recipientName("Minh Anh")
                .purpose("INVITATION")
                .build();

        when(geminiAiService.composeInvitationEmail(any(AiEmailRequest.class)))
                .thenReturn(AiEmailResponse.builder()
                        .subject("Lời mời tham dự Vietnam AI Summit")
                        .body("Chào Minh Anh, hẹn gặp bạn tại sự kiện!")
                        .usedFallback(false)
                        .build());

        mockMvc.perform(post("/api/ai/compose-invitation")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.subject").value("Lời mời tham dự Vietnam AI Summit"))
                .andExpect(jsonPath("$.data.usedFallback").value(false));
    }
}
