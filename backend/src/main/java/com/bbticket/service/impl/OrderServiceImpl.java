package com.bbticket.service.impl;

import com.bbticket.dto.request.OrderRequest;
import com.bbticket.dto.request.PaymentConfirmRequest;
import com.bbticket.dto.response.OrderResponse;
import com.bbticket.entity.Event;
import com.bbticket.entity.Order;
import com.bbticket.entity.Ticket;
import com.bbticket.entity.TicketType;
import com.bbticket.entity.User;
import com.bbticket.entity.enums.EventStatus;
import com.bbticket.entity.enums.OrderStatus;
import com.bbticket.entity.enums.TicketStatus;
import com.bbticket.exception.BadRequestException;
import com.bbticket.exception.ResourceNotFoundException;
import com.bbticket.exception.TicketSoldOutException;
import com.bbticket.exception.UnauthorizedException;
import com.bbticket.repository.EventRepository;
import com.bbticket.repository.OrderRepository;
import com.bbticket.repository.TicketRepository;
import com.bbticket.repository.TicketTypeRepository;
import com.bbticket.repository.UserRepository;
import com.bbticket.service.OrderService;
import com.bbticket.util.QrCodeGeneratorUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final TicketRepository ticketRepository;
    private final TicketTypeRepository ticketTypeRepository;
    private final EventRepository eventRepository;
    private final UserRepository userRepository;
    private final QrCodeGeneratorUtil qrCodeGeneratorUtil;

    @Override
    @Transactional
    public OrderResponse createOrder(Long userId, OrderRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản người dùng"));

        Event event = eventRepository.findById(request.getEventId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sự kiện"));

        if (event.getStatus() != EventStatus.APPROVED) {
            throw new BadRequestException("Sự kiện hiện chưa mở bán vé công khai");
        }

        BigDecimal totalAmount = BigDecimal.ZERO;
        List<Ticket> preparedTickets = new ArrayList<>();

        Order order = Order.builder()
                .user(user)
                .event(event)
                .orderCode(qrCodeGeneratorUtil.generateOrderCode())
                .buyerName(request.getBuyerName().trim())
                .buyerEmail(request.getBuyerEmail().trim())
                .buyerPhone(request.getBuyerPhone().trim())
                .paymentMethod("MOCK_QR_TRANSFER")
                .status(OrderStatus.PENDING)
                .build();

        for (OrderRequest.OrderItemRequest item : request.getItems()) {
            TicketType tier = ticketTypeRepository.findById(item.getTicketTypeId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy hạng vé"));

            if (!tier.getEvent().getId().equals(event.getId())) {
                throw new BadRequestException("Hạng vé không thuộc sự kiện đã chọn");
            }

            if (item.getQuantity() > tier.getMaxPerOrder()) {
                throw new BadRequestException(
                        "Hạng vé " + tier.getName() + " chỉ cho phép tối đa " + tier.getMaxPerOrder() + " vé mỗi đơn"
                );
            }

            // Trừ tồn kho nguyên tử trong Transaction để chống Overselling
            int updatedRows = ticketTypeRepository.decrementRemainingQuantity(tier.getId(), item.getQuantity());
            if (updatedRows == 0) {
                throw new TicketSoldOutException(
                        "Hạng vé " + tier.getName() + " không đủ số lượng còn lại"
                );
            }

            BigDecimal lineTotal = tier.getPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
            totalAmount = totalAmount.add(lineTotal);

            for (int i = 0; i < item.getQuantity(); i++) {
                preparedTickets.add(Ticket.builder()
                        .order(order)
                        .ticketType(tier)
                        .event(event)
                        .attendee(user)
                        .ticketCode(qrCodeGeneratorUtil.generateTicketCode(tier.getName()))
                        .qrToken(qrCodeGeneratorUtil.generateUniqueQrToken())
                        .status(TicketStatus.VALID)
                        .build());
            }
        }

        order.setTotalAmount(totalAmount);
        order.setTickets(preparedTickets);
        Order savedOrder = orderRepository.save(order);
        return OrderResponse.from(savedOrder, false);
    }

    @Override
    @Transactional
    public OrderResponse confirmMockPayment(Long userId, Long orderId, PaymentConfirmRequest request) {
        Order order = orderRepository.findWithDetailsById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy đơn đặt vé"));

        if (!order.getUser().getId().equals(userId)) {
            throw new UnauthorizedException("Bạn không có quyền xác nhận đơn hàng này");
        }

        if (order.getStatus() == OrderStatus.PAID) {
            return OrderResponse.from(order, true);
        }

        if (order.getStatus() != OrderStatus.PENDING) {
            throw new BadRequestException("Đơn hàng không ở trạng thái chờ thanh toán");
        }

        if (request != null && request.getPaymentMethod() != null && !request.getPaymentMethod().isBlank()) {
            order.setPaymentMethod(request.getPaymentMethod().trim());
        }
        order.setStatus(OrderStatus.PAID);
        order.setPaidAt(LocalDateTime.now());

        Order paidOrder = orderRepository.save(order);
        return OrderResponse.from(paidOrder, true);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderResponse> getMyOrders(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(o -> OrderResponse.from(o, o.getStatus() == OrderStatus.PAID))
                .toList();
    }
}
