package com.bbticket.controller;

import com.bbticket.dto.request.UpdateProfileRequest;
import com.bbticket.dto.response.UserResponse;
import com.bbticket.entity.User;
import com.bbticket.entity.enums.Role;
import com.bbticket.entity.enums.UserStatus;
import com.bbticket.exception.GlobalExceptionHandler;
import com.bbticket.security.CustomUserDetailsService;
import com.bbticket.security.JwtTokenProvider;
import com.bbticket.security.UserPrincipal;
import com.bbticket.service.UserService;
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

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = UserController.class)
@AutoConfigureMockMvc(addFilters = false)
@Import(GlobalExceptionHandler.class)
class UserControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private UserService userService;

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
    void getMyProfile_authenticated_returnsProfile() throws Exception {
        mockPrincipal(3L);
        when(userService.getCurrentUserProfile(3L)).thenReturn(
                UserResponse.builder()
                        .id(3L)
                        .fullName("Nguyễn Minh Anh")
                        .email("attendee@bbticket.vn")
                        .role(Role.ATTENDEE)
                        .status(UserStatus.ACTIVE)
                        .build()
        );

        mockMvc.perform(get("/api/users/me"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.email").value("attendee@bbticket.vn"));
        SecurityContextHolder.clearContext();
    }

    @Test
    void updateMyProfile_validRequest_returnsUpdatedProfile() throws Exception {
        mockPrincipal(3L);
        UpdateProfileRequest req = UpdateProfileRequest.builder()
                .fullName("Nguyễn Minh Anh Updated")
                .phone("0909888777")
                .build();

        when(userService.updateCurrentUserProfile(eq(3L), any(UpdateProfileRequest.class)))
                .thenReturn(UserResponse.builder()
                        .id(3L)
                        .fullName("Nguyễn Minh Anh Updated")
                        .phone("0909888777")
                        .email("attendee@bbticket.vn")
                        .role(Role.ATTENDEE)
                        .status(UserStatus.ACTIVE)
                        .build());

        mockMvc.perform(put("/api/users/me")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.fullName").value("Nguyễn Minh Anh Updated"));
        SecurityContextHolder.clearContext();
    }
}
