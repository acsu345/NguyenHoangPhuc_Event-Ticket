package com.bbticket.dto.response;

import com.bbticket.entity.Order;
import com.bbticket.entity.enums.OrderStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderResponse {

    private Long id;
    private String orderCode;
    private Long eventId;
    private String eventTitle;
    private String buyerName;
    private String buyerEmail;
    private String buyerPhone;
    private BigDecimal totalAmount;
    private String paymentMethod;
    private OrderStatus status;
    private LocalDateTime paidAt;
    private LocalDateTime createdAt;
    private List<TicketResponse> tickets;

    public static OrderResponse from(Order order, boolean includeTickets) {
        List<TicketResponse> ticketList = includeTickets && order.getTickets() != null
                ? order.getTickets().stream().map(TicketResponse::from).toList()
                : List.of();

        return OrderResponse.builder()
                .id(order.getId())
                .orderCode(order.getOrderCode())
                .eventId(order.getEvent().getId())
                .eventTitle(order.getEvent().getTitle())
                .buyerName(order.getBuyerName())
                .buyerEmail(order.getBuyerEmail())
                .buyerPhone(order.getBuyerPhone())
                .totalAmount(order.getTotalAmount())
                .paymentMethod(order.getPaymentMethod())
                .status(order.getStatus())
                .paidAt(order.getPaidAt())
                .createdAt(order.getCreatedAt())
                .tickets(ticketList)
                .build();
    }
}
