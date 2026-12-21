package com.bbticket.controller;

import com.bbticket.dto.response.EventResponse;
import com.bbticket.dto.response.TicketTypeResponse;
import com.bbticket.entity.enums.EventStatus;
import com.bbticket.exception.GlobalExceptionHandler;
import com.bbticket.exception.ResourceNotFoundException;
import com.bbticket.security.CustomUserDetailsService;
import com.bbticket.security.JwtTokenProvider;
import com.bbticket.service.EventService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = EventController.class)
@AutoConfigureMockMvc(addFilters = false)
@Import(GlobalExceptionHandler.class)
class EventControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private EventService eventService;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @MockBean
    private CustomUserDetailsService customUserDetailsService;

    @Test
    void getPublicEvents_returnsApprovedEvents() throws Exception {
        EventResponse event = EventResponse.builder()
                .id(1L)
                .title("Vietnam AI & Product Summit 2026")
                .slug("vietnam-ai-product-summit-2026")
                .categoryName("Công nghệ")
                .categorySlug("cong-nghe")
                .location("TP.HCM")
                .startTime(LocalDateTime.of(2026, 8, 21, 8, 30))
                .endTime(LocalDateTime.of(2026, 8, 21, 17, 30))
                .status(EventStatus.APPROVED)
                .ticketTypes(List.of(
                        TicketTypeResponse.builder()
                                .id(10L)
                                .eventId(1L)
                                .name("Early Bird")
                                .price(BigDecimal.valueOf(450000))
                                .totalQuantity(100)
                                .remainingQuantity(45)
                                .maxPerOrder(4)
                                .build()
                ))
                .build();

        when(eventService.searchPublicEvents(any(), any(), any(), any(), any(), any(), any(), any(), any()))
                .thenReturn(List.of(event));

        mockMvc.perform(get("/api/events").param("categorySlug", "cong-nghe"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].title").value("Vietnam AI & Product Summit 2026"))
                .andExpect(jsonPath("$.data[0].ticketTypes[0].name").value("Early Bird"));
    }

    @Test
    void getEventDetail_missingId_returnsNotFound() throws Exception {
        when(eventService.getPublicEventDetail("999"))
                .thenThrow(new ResourceNotFoundException("Không tìm thấy sự kiện"));

        mockMvc.perform(get("/api/events/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success").value(false));
    }
}
