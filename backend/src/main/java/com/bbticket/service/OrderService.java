package com.bbticket.service;

import com.bbticket.dto.request.OrderRequest;
import com.bbticket.dto.request.PaymentConfirmRequest;
import com.bbticket.dto.response.OrderResponse;

import java.util.List;

public interface OrderService {

    OrderResponse createOrder(Long userId, OrderRequest request);

    OrderResponse confirmMockPayment(Long userId, Long orderId, PaymentConfirmRequest request);

    List<OrderResponse> getMyOrders(Long userId);
}
