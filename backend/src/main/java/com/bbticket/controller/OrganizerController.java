package com.bbticket.controller;

import com.bbticket.dto.request.EventRequest;
import com.bbticket.dto.response.ApiResponse;
import com.bbticket.dto.response.EventResponse;
import com.bbticket.dto.response.OrganizerDashboardResponse;
import com.bbticket.dto.response.OrganizerStatsResponse;
import com.bbticket.security.UserPrincipal;
import com.bbticket.service.OrganizerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/organizer")
@RequiredArgsConstructor
@Tag(name = "Organizer Events & Dashboard", description = "Ban tổ chức tạo/sửa sự kiện, xem thống kê doanh thu & check-in")
public class OrganizerController {

    private final OrganizerService organizerService;

    @GetMapping("/dashboard")
    @Operation(summary = "Tổng quan doanh thu, tiến độ bán vé và tỷ lệ check-in của Ban tổ chức")
    public ResponseEntity<ApiResponse<OrganizerDashboardResponse>> getDashboard(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok(organizerService.getOrganizerDashboard(principal.getId())));
    }

    @GetMapping("/events")
    @Operation(summary = "Danh sách sự kiện của Ban tổ chức hiện tại")
    public ResponseEntity<ApiResponse<List<EventResponse>>> getMyEvents(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok(organizerService.getOrganizerEvents(principal.getId())));
    }

    @GetMapping("/events/{id}/stats")
    @Operation(summary = "Thống kê doanh thu, tiến độ bán vé theo hạng và tỷ lệ check-in của sự kiện")
    public ResponseEntity<ApiResponse<OrganizerStatsResponse>> getEventStats(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(ApiResponse.ok(organizerService.getEventStats(principal.getId(), id)));
    }

    @PostMapping("/events")
    @Operation(summary = "Tạo sự kiện mới kèm danh sách hạng vé động")
    public ResponseEntity<ApiResponse<EventResponse>> createEvent(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody EventRequest request
    ) {
        EventResponse created = organizerService.createEvent(principal.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Tạo sự kiện thành công", created));
    }

    @PutMapping("/events/{id}")
    @Operation(summary = "Cập nhật thông tin sự kiện và hạng vé")
    public ResponseEntity<ApiResponse<EventResponse>> updateEvent(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody EventRequest request
    ) {
        EventResponse updated = organizerService.updateEvent(principal.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.ok("Cập nhật sự kiện thành công", updated));
    }
}
