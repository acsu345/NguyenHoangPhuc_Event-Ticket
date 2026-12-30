package com.bbticket.controller;

import com.bbticket.dto.request.AiEmailRequest;
import com.bbticket.dto.response.AiEmailResponse;
import com.bbticket.dto.response.ApiResponse;
import com.bbticket.service.GeminiAiService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
@Tag(name = "AI Assistant", description = "Trợ lý AI thông minh tích hợp Google Gemini (gemini-2.5-flash)")
public class AiAssistantController {

    private final GeminiAiService geminiAiService;

    @PostMapping("/compose-invitation")
    @Operation(summary = "Soạn tiêu đề và nội dung email mời hoặc nhắc lịch sự kiện cá nhân hóa")
    public ResponseEntity<ApiResponse<AiEmailResponse>> composeInvitation(
            @Valid @RequestBody AiEmailRequest request
    ) {
        AiEmailResponse response = geminiAiService.composeInvitationEmail(request);
        return ResponseEntity.ok(ApiResponse.ok("Soạn email thành công", response));
    }
}
