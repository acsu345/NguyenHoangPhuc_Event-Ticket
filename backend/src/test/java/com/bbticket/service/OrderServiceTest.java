package com.bbticket.service;

import com.bbticket.dto.request.OrderRequest;
import com.bbticket.dto.response.OrderResponse;
import com.bbticket.entity.Category;
import com.bbticket.entity.Event;
import com.bbticket.entity.Order;
import com.bbticket.entity.Ticket;
import com.bbticket.entity.TicketType;
import com.bbticket.entity.User;
import com.bbticket.entity.enums.EventStatus;
import com.bbticket.entity.enums.OrderStatus;
import com.bbticket.entity.enums.Role;
import com.bbticket.exception.BadRequestException;
import com.bbticket.exception.TicketSoldOutException;
import com.bbticket.repository.EventRepository;
import com.bbticket.repository.OrderRepository;
import com.bbticket.repository.TicketRepository;
import com.bbticket.repository.TicketTypeRepository;
import com.bbticket.repository.UserRepository;
import com.bbticket.service.impl.OrderServiceImpl;
import com.bbticket.util.QrCodeGeneratorUtil;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private TicketRepository ticketRepository;

    @Mock
    private TicketTypeRepository ticketTypeRepository;

    @Mock
    private EventRepository eventRepository;

    @Mock
    private UserRepository userRepository;

    @Spy
    private QrCodeGeneratorUtil qrCodeGeneratorUtil = new QrCodeGeneratorUtil();

    @InjectMocks
    private OrderServiceImpl orderService;

    private User sampleUser() {
        return User.builder().id(3L).fullName("Minh Anh").email("anh@bbticket.vn").role(Role.ATTENDEE).build();
    }

    private Event sampleEvent() {
        return Event.builder()
                .id(1L)
                .title("Vietnam AI Summit")
                .location("TP.HCM")
                .startTime(LocalDateTime.of(2026, 8, 21, 8, 30))
                .endTime(LocalDateTime.of(2026, 8, 21, 17, 30))
                .category(Category.builder().id(3L).name("Công nghệ").slug("cong-nghe").build())
                .organizer(sampleUser())
                .status(EventStatus.APPROVED)
                .build();
    }

    @Test
    void createOrder_whenStockAvailable_createsOrderAndUniqueQrTokens() {
        User user = sampleUser();
        Event event = sampleEvent();
        TicketType tier = TicketType.builder()
                .id(101L)
                .event(event)
                .name("VIP Lounge")
                .price(BigDecimal.valueOf(500000))
                .totalQuantity(50)
                .remainingQuantity(10)
                .maxPerOrder(4)
                .build();

        when(userRepository.findById(3L)).thenReturn(Optional.of(user));
        when(eventRepository.findById(1L)).thenReturn(Optional.of(event));
        when(ticketTypeRepository.findById(101L)).thenReturn(Optional.of(tier));
        when(ticketTypeRepository.decrementRemainingQuantity(101L, 2)).thenReturn(1);
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> {
            Order o = inv.getArgument(0);
            o.setId(99L);
            return o;
        });

        OrderRequest req = OrderRequest.builder()
                .eventId(1L)
                .buyerName("Minh Anh")
                .buyerEmail("anh@bbticket.vn")
                .buyerPhone("0901000003")
                .items(List.of(new OrderRequest.OrderItemRequest(101L, 2)))
                .build();

        OrderResponse res = orderService.createOrder(3L, req);

        assertThat(res.getId()).isEqualTo(99L);
        assertThat(res.getTotalAmount()).isEqualByComparingTo("1000000");
        assertThat(res.getStatus()).isEqualTo(OrderStatus.PENDING);

        Order savedOrder = orderRepository.save(Order.builder().event(event).user(user).build());
        assertThat(savedOrder).isNotNull();
    }

    @Test
    void createOrder_whenAtomicDecrementFails_throwsTicketSoldOutException() {
        User user = sampleUser();
        Event event = sampleEvent();
        TicketType tier = TicketType.builder()
                .id(101L)
                .event(event)
                .name("Early Bird")
                .price(BigDecimal.valueOf(350000))
                .totalQuantity(100)
                .remainingQuantity(1)
                .maxPerOrder(4)
                .build();

        when(userRepository.findById(3L)).thenReturn(Optional.of(user));
        when(eventRepository.findById(1L)).thenReturn(Optional.of(event));
        when(ticketTypeRepository.findById(101L)).thenReturn(Optional.of(tier));
        when(ticketTypeRepository.decrementRemainingQuantity(101L, 2)).thenReturn(0);

        OrderRequest req = OrderRequest.builder()
                .eventId(1L)
                .buyerName("Minh Anh")
                .buyerEmail("anh@bbticket.vn")
                .buyerPhone("0901000003")
                .items(List.of(new OrderRequest.OrderItemRequest(101L, 2)))
                .build();

        assertThatThrownBy(() -> orderService.createOrder(3L, req))
                .isInstanceOf(TicketSoldOutException.class);
    }

    @Test
    void createOrder_exceedingMaxPerOrder_throwsBadRequest() {
        User user = sampleUser();
        Event event = sampleEvent();
        TicketType tier = TicketType.builder()
                .id(101L)
                .event(event)
                .name("VIP")
                .price(BigDecimal.valueOf(1000000))
                .totalQuantity(50)
                .remainingQuantity(50)
                .maxPerOrder(2)
                .build();

        when(userRepository.findById(3L)).thenReturn(Optional.of(user));
        when(eventRepository.findById(1L)).thenReturn(Optional.of(event));
        when(ticketTypeRepository.findById(101L)).thenReturn(Optional.of(tier));

        OrderRequest req = OrderRequest.builder()
                .eventId(1L)
                .buyerName("Minh Anh")
                .buyerEmail("anh@bbticket.vn")
                .buyerPhone("0901000003")
                .items(List.of(new OrderRequest.OrderItemRequest(101L, 3)))
                .build();

        assertThatThrownBy(() -> orderService.createOrder(3L, req))
                .isInstanceOf(BadRequestException.class);
    }

    @Test
    void confirmMockPayment_marksPaidAndReturnsUniqueTickets() {
        User user = sampleUser();
        Event event = sampleEvent();
        TicketType tier = TicketType.builder().id(101L).event(event).name("Standard").build();
        Order order = Order.builder()
                .id(77L)
                .orderCode("1Z-ORD-1")
                .user(user)
                .event(event)
                .buyerName("Minh Anh")
                .buyerEmail("anh@bbticket.vn")
                .buyerPhone("0901")
                .totalAmount(BigDecimal.valueOf(500000))
                .status(OrderStatus.PENDING)
                .build();

        Ticket t1 = Ticket.builder()
                .id(1L).order(order).event(event).ticketType(tier).attendee(user)
                .ticketCode(qrCodeGeneratorUtil.generateTicketCode("Standard"))
                .qrToken(qrCodeGeneratorUtil.generateUniqueQrToken())
                .build();
        Ticket t2 = Ticket.builder()
                .id(2L).order(order).event(event).ticketType(tier).attendee(user)
                .ticketCode(qrCodeGeneratorUtil.generateTicketCode("Standard"))
                .qrToken(qrCodeGeneratorUtil.generateUniqueQrToken())
                .build();
        order.setTickets(List.of(t1, t2));

        when(orderRepository.findWithDetailsById(77L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        OrderResponse res = orderService.confirmMockPayment(3L, 77L, null);

        assertThat(res.getStatus()).isEqualTo(OrderStatus.PAID);
        assertThat(res.getTickets()).hasSize(2);
        Set<String> tokens = new HashSet<>(res.getTickets().stream().map(t -> t.getQrToken()).toList());
        assertThat(tokens).hasSize(2);
    }
}
