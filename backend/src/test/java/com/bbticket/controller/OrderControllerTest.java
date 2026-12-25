package com.bbticket.controller;

import com.bbticket.dto.request.OrderRequest;
import com.bbticket.dto.response.OrderResponse;
import com.bbticket.dto.response.TicketResponse;
import com.bbticket.entity.User;
import com.bbticket.entity.enums.OrderStatus;
import com.bbticket.entity.enums.Role;
import com.bbticket.entity.enums.TicketStatus;
import com.bbticket.entity.enums.UserStatus;
import com.bbticket.exception.GlobalExceptionHandler;
import com.bbticket.exception.TicketSoldOutException;
import com.bbticket.security.CustomUserDetailsService;
import com.bbticket.security.JwtTokenProvider;
import com.bbticket.security.UserPrincipal;
import com.bbticket.service.OrderService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = OrderController.class)
@AutoConfigureMockMvc(addFilters = false)
@Import(GlobalExceptionHandler.class)
class OrderControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private OrderService orderService;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @MockBean
    private CustomUserDetailsService customUserDetailsService;

    private void mockPrincipal(Long userId) {
        User user = User.builder()
                .id(userId)
                .fullName("Nguyễn Minh Anh")
                .email("attendee@bbticket.vn")
                .passwordHash("hashed")
                .role(Role.ATTENDEE)
                .status(UserStatus.ACTIVE)
                .build();
        UserPrincipal principal = new UserPrincipal(user);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities())
        );
    }

    @Test
    void createOrder_soldOut_returnsConflict() throws Exception {
        mockPrincipal(3L);
        OrderRequest req = OrderRequest.builder()
                .eventId(1L)
                .buyerName("Minh Anh")
                .buyerEmail("anh@bbticket.vn")
                .buyerPhone("0901000003")
                .items(List.of(new OrderRequest.OrderItemRequest(101L, 2)))
                .build();

        when(orderService.createOrder(eq(3L), any(OrderRequest.class)))
                .thenThrow(new TicketSoldOutException("Hạng vé Early Bird không đủ số lượng còn lại"));

        mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.success").value(false));
        SecurityContextHolder.clearContext();
    }

    @Test
    void confirmPayment_validOrder_returnsPaidOrderWithQrTickets() throws Exception {
        mockPrincipal(3L);
        OrderResponse response = OrderResponse.builder()
                .id(15L)
                .orderCode("1Z-ORD-20261225-0001")
                .status(OrderStatus.PAID)
                .totalAmount(BigDecimal.valueOf(450000))
                .tickets(List.of(
                        TicketResponse.builder()
                                .id(10L)
                                .ticketCode("1Z-8492-VIP")
                                .qrToken("qr-1z-uuid-01")
                                .status(TicketStatus.VALID)
                                .build()
                ))
                .build();

        when(orderService.confirmMockPayment(eq(3L), eq(15L), any())).thenReturn(response);

        mockMvc.perform(post("/api/orders/15/confirm-payment"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("PAID"))
                .andExpect(jsonPath("$.data.tickets[0].qrToken").value("qr-1z-uuid-01"));
        SecurityContextHolder.clearContext();
    }
}
