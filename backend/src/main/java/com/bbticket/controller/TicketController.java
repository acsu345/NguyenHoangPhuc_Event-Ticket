package com.bbticket.controller;

import com.bbticket.dto.response.ApiResponse;
import com.bbticket.dto.response.TicketResponse;
import com.bbticket.security.UserPrincipal;
import com.bbticket.service.TicketService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/tickets")
@RequiredArgsConstructor
@Tag(name = "My Tickets", description = "Ví vé điện tử QR của người tham dự")
public class TicketController {

    private final TicketService ticketService;

    @GetMapping("/my")
    @Operation(summary = "Lấy danh sách vé điện tử đã thanh toán của tôi")
    public ResponseEntity<ApiResponse<List<TicketResponse>>> getMyTickets(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok(ticketService.getMyTickets(principal.getId())));
    }
}
