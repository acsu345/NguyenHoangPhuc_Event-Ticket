package com.bbticket.controller;

import com.bbticket.dto.request.OrderRequest;
import com.bbticket.dto.request.PaymentConfirmRequest;
import com.bbticket.dto.response.ApiResponse;
import com.bbticket.dto.response.OrderResponse;
import com.bbticket.security.UserPrincipal;
import com.bbticket.service.OrderService;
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
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
@Tag(name = "Orders", description = "Đặt vé (@Transactional) và xác nhận thanh toán mô phỏng")
public class OrderController {

    private final OrderService orderService;

    @PostMapping
    @Operation(summary = "Tạo đơn đặt vé và giữ tồn kho nguyên tử")
    public ResponseEntity<ApiResponse<OrderResponse>> createOrder(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody OrderRequest request
    ) {
        OrderResponse response = orderService.createOrder(principal.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Tạo đơn đặt vé thành công", response));
    }

    @PostMapping("/{id}/confirm-payment")
    @Operation(summary = "Xác nhận thanh toán mô phỏng và phát hành vé điện tử QR")
    public ResponseEntity<ApiResponse<OrderResponse>> confirmPayment(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @RequestBody(required = false) PaymentConfirmRequest request
    ) {
        OrderResponse response = orderService.confirmMockPayment(principal.getId(), id, request);
        return ResponseEntity.ok(ApiResponse.ok("Thanh toán thành công, vé QR đã được phát hành", response));
    }

    @GetMapping("/my")
    @Operation(summary = "Lịch sử đơn đặt vé của tôi")
    public ResponseEntity<ApiResponse<List<OrderResponse>>> getMyOrders(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.ok(orderService.getMyOrders(principal.getId())));
    }
}
