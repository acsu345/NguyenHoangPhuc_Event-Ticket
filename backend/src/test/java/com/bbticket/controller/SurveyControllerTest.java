package com.bbticket.controller;

import com.bbticket.dto.request.SurveyRequest;
import com.bbticket.dto.response.SurveyItemResponse;
import com.bbticket.entity.User;
import com.bbticket.entity.enums.Role;
import com.bbticket.entity.enums.UserStatus;
import com.bbticket.exception.GlobalExceptionHandler;
import com.bbticket.security.CustomUserDetailsService;
import com.bbticket.security.JwtTokenProvider;
import com.bbticket.security.UserPrincipal;
import com.bbticket.service.SurveyService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.AfterEach;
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

import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = SurveyController.class)
@AutoConfigureMockMvc(addFilters = false)
@Import(GlobalExceptionHandler.class)
class SurveyControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private SurveyService surveyService;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @MockBean
    private CustomUserDetailsService customUserDetailsService;

    @AfterEach
    void cleanup() {
        SecurityContextHolder.clearContext();
    }

    private void mockUser(Long id, Role role) {
        User user = User.builder()
                .id(id)
                .fullName("Tester")
                .email("tester@bbticket.vn")
                .passwordHash("hash")
                .role(role)
                .status(UserStatus.ACTIVE)
                .build();
        UserPrincipal principal = new UserPrincipal(user);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities())
        );
    }

    @Test
    void submitSurvey_validRequest_returnsCreated() throws Exception {
        mockUser(3L, Role.ATTENDEE);
        SurveyRequest request = SurveyRequest.builder()
                .eventId(1L)
                .rating(5)
                .comment("Sự kiện tổ chức rất chuyên nghiệp")
                .build();

        when(surveyService.submitSurvey(eq(3L), any(SurveyRequest.class)))
                .thenReturn(SurveyItemResponse.builder()
                        .id(12L)
                        .eventId(1L)
                        .userName("Minh Anh")
                        .rating(5)
                        .comment("Sự kiện tổ chức rất chuyên nghiệp")
                        .submittedAt(LocalDateTime.now())
                        .build());

        mockMvc.perform(post("/api/surveys")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.rating").value(5));
    }

    @Test
    void getEventSurveys_returnsList() throws Exception {
        mockUser(2L, Role.ORGANIZER);
        when(surveyService.getEventSurveys(2L, 1L)).thenReturn(List.of(
                SurveyItemResponse.builder().id(1L).eventId(1L).userName("Minh Anh").rating(5).comment("Tuyệt vời").build()
        ));

        mockMvc.perform(get("/api/surveys/event/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].userName").value("Minh Anh"));
    }
}
