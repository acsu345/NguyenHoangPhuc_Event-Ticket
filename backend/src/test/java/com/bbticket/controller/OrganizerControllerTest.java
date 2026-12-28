package com.bbticket.controller;

import com.bbticket.dto.request.EventRequest;
import com.bbticket.dto.request.TicketTypeRequest;
import com.bbticket.dto.response.EventResponse;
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
}
