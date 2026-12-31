package com.bbticket.controller;

import com.bbticket.dto.request.SurveyRequest;
import com.bbticket.dto.response.ApiResponse;
import com.bbticket.dto.response.SurveyItemResponse;
import com.bbticket.security.UserPrincipal;
import com.bbticket.service.SurveyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/surveys")
@RequiredArgsConstructor
@Tag(name = "Surveys", description = "Khảo sát đánh giá của người tham dự sau sự kiện")
public class SurveyController {

    private final SurveyService surveyService;

    @PostMapping
    @Operation(summary = "Người tham dự gửi đánh giá trải nghiệm sau sự kiện")
    public ResponseEntity<ApiResponse<SurveyItemResponse>> submitSurvey(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody SurveyRequest request
    ) {
        SurveyItemResponse saved = surveyService.submitSurvey(principal.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Gửi đánh giá khảo sát thành công", saved));
    }

    @GetMapping("/event/{eventId}")
    @PreAuthorize("hasAnyRole('ORGANIZER', 'ADMIN')")
    @Operation(summary = "Ban tổ chức xem danh sách phản hồi khảo sát của sự kiện")
    public ResponseEntity<ApiResponse<List<SurveyItemResponse>>> getEventSurveys(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long eventId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(surveyService.getEventSurveys(principal.getId(), eventId)));
    }
}
