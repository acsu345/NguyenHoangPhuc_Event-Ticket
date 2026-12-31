package com.bbticket.controller;

import com.bbticket.dto.request.EventRequest;
import com.bbticket.dto.request.TicketTypeRequest;
import com.bbticket.dto.response.EventResponse;
import com.bbticket.dto.response.OrganizerDashboardResponse;
import com.bbticket.dto.response.OrganizerStatsResponse;
import com.bbticket.entity.User;
import com.bbticket.entity.enums.EventStatus;
import com.bbticket.entity.enums.Role;
import com.bbticket.entity.enums.UserStatus;
import com.bbticket.exception.GlobalExceptionHandler;
import com.bbticket.security.CustomUserDetailsService;
import com.bbticket.security.JwtTokenProvider;
import com.bbticket.security.UserPrincipal;
import com.bbticket.service.OrganizerService;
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
import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = OrganizerController.class)
@AutoConfigureMockMvc(addFilters = false)
@Import(GlobalExceptionHandler.class)
class OrganizerControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private OrganizerService organizerService;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @MockBean
    private CustomUserDetailsService customUserDetailsService;

    private void mockOrganizer(Long id) {
        User org = User.builder()
                .id(id)
                .fullName("Organizer")
                .email("organizer@bbticket.vn")
                .passwordHash("hash")
                .role(Role.ORGANIZER)
                .status(UserStatus.ACTIVE)
                .build();
        UserPrincipal principal = new UserPrincipal(org);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities())
        );
    }

    @Test
    void createEvent_validRequest_returnsCreatedEvent() throws Exception {
        mockOrganizer(2L);
        EventRequest request = EventRequest.builder()
                .title("Tech Meetup 2027")
                .categoryId(3L)
                .description("Buổi gặp mặt kỹ sư phần mềm")
                .location("Hà Nội")
                .address("Cầu Giấy, Hà Nội")
                .startTime(LocalDateTime.of(2027, 2, 10, 9, 0))
                .endTime(LocalDateTime.of(2027, 2, 10, 12, 0))
                .ticketTypes(List.of(
                        TicketTypeRequest.builder()
                                .name("Standard")
                                .price(BigDecimal.valueOf(150000))
                                .totalQuantity(100)
                                .maxPerOrder(5)
                                .build()
                ))
                .build();

        when(organizerService.createEvent(eq(2L), any(EventRequest.class)))
                .thenReturn(EventResponse.builder()
                        .id(10L)
                        .title("Tech Meetup 2027")
                        .status(EventStatus.APPROVED)
                        .build());

        mockMvc.perform(post("/api/organizer/events")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.title").value("Tech Meetup 2027"));
        SecurityContextHolder.clearContext();
    }

    @Test
    void getDashboardAndEventStats_returnsAggregatedMetrics() throws Exception {
        mockOrganizer(2L);

        when(organizerService.getOrganizerDashboard(2L)).thenReturn(
                OrganizerDashboardResponse.builder()
                        .stats(OrganizerDashboardResponse.DashboardStats.builder()
                                .totalRevenue(BigDecimal.valueOf(12000000))
                                .ticketsSold(50)
                                .ticketsTotal(100)
                                .checkinRatePercent(80.0)
                                .avgCheckinSeconds(1.4)
                                .build())
                        .rows(List.of(
                                OrganizerDashboardResponse.EventRow.builder()
                                        .id(1L)
                                        .title("Tech Meetup 2027")
                                        .ticketsSold(50)
                                        .ticketsTotal(100)
                                        .revenue(BigDecimal.valueOf(12000000))
                                        .statusLabel("Đang mở bán")
                                        .statusTone("success")
                                        .build()
                        ))
                        .build()
        );

        when(organizerService.getEventStats(2L, 1L)).thenReturn(
                OrganizerStatsResponse.builder()
                        .eventId(1L)
                        .eventTitle("Tech Meetup 2027")
                        .totalRevenue(BigDecimal.valueOf(12000000))
                        .ticketsSold(50)
                        .ticketsTotal(100)
                        .checkedInCount(40)
                        .checkinRatePercent(80.0)
                        .build()
        );

        mockMvc.perform(get("/api/organizer/dashboard"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.stats.ticketsSold").value(50))
                .andExpect(jsonPath("$.data.rows[0].statusLabel").value("Đang mở bán"));

        mockMvc.perform(get("/api/organizer/events/1/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.checkedInCount").value(40))
                .andExpect(jsonPath("$.data.checkinRatePercent").value(80.0));

        SecurityContextHolder.clearContext();
    }
}
