package com.bbticket.controller;

import com.bbticket.dto.request.CheckinVerifyRequest;
import com.bbticket.dto.response.ApiResponse;
import com.bbticket.dto.response.CheckinResponse;
import com.bbticket.security.UserPrincipal;
import com.bbticket.service.CheckinService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@Tag(name = "Check-in QR", description = "Xác thực check-in QR thời gian thực chống quét trùng lặp")
public class CheckinController {

    private final CheckinService checkinService;

    @PostMapping("/api/checkin/verify")
    @Operation(summary = "Xác thực mã QR / mã vé dự phòng tại cổng check-in")
    public ResponseEntity<ApiResponse<CheckinResponse>> verifyCheckin(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CheckinVerifyRequest request
    ) {
        CheckinResponse response = checkinService.verifyCheckin(principal.getId(), request);
        return ResponseEntity.ok(ApiResponse.ok(response.getMessage(), response));
    }

    @GetMapping("/api/organizer/events/{eventId}/checkin-logs")
    @Operation(summary = "Lịch sử quét QR check-in theo sự kiện")
    public ResponseEntity<ApiResponse<List<CheckinResponse.CheckinLogItem>>> getEventCheckinLogs(
            @PathVariable Long eventId
    ) {
        return ResponseEntity.ok(ApiResponse.ok(checkinService.getEventCheckinLogs(eventId)));
    }
}
