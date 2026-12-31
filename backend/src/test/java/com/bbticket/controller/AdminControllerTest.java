package com.bbticket.controller;

import com.bbticket.dto.request.CategoryRequest;
import com.bbticket.dto.request.EventStatusUpdateRequest;
import com.bbticket.dto.request.UserStatusUpdateRequest;
import com.bbticket.dto.response.CategoryResponse;
import com.bbticket.dto.response.EventResponse;
import com.bbticket.dto.response.UserResponse;
import com.bbticket.entity.enums.EventStatus;
import com.bbticket.entity.enums.Role;
import com.bbticket.entity.enums.UserStatus;
import com.bbticket.exception.GlobalExceptionHandler;
import com.bbticket.security.CustomUserDetailsService;
import com.bbticket.security.JwtTokenProvider;
import com.bbticket.service.AdminService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = AdminController.class)
@AutoConfigureMockMvc(addFilters = false)
@Import(GlobalExceptionHandler.class)
class AdminControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private AdminService adminService;

    @MockBean
    private JwtTokenProvider jwtTokenProvider;

    @MockBean
    private CustomUserDetailsService customUserDetailsService;

    @Test
    void createCategory_returnsCreated() throws Exception {
        CategoryRequest req = CategoryRequest.builder()
                .name("Ẩm thực & Lễ hội")
                .description("Lễ hội văn hóa ẩm thực")
                .build();

        when(adminService.createCategory(any(CategoryRequest.class)))
                .thenReturn(CategoryResponse.builder()
                        .id(6L)
                        .name("Ẩm thực & Lễ hội")
                        .slug("am-thuc-le-hoi")
                        .isActive(true)
                        .build());

        mockMvc.perform(post("/api/admin/categories")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.slug").value("am-thuc-le-hoi"));
    }

    @Test
    void moderateEvent_returnsApprovedEvent() throws Exception {
        when(adminService.moderateEvent(3L, EventStatus.APPROVED))
                .thenReturn(EventResponse.builder().id(3L).title("Workshop").status(EventStatus.APPROVED).build());

        mockMvc.perform(patch("/api/admin/events/3/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new EventStatusUpdateRequest(EventStatus.APPROVED))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("APPROVED"));
    }

    @Test
    void listAndLockUser_returnsUpdatedStatus() throws Exception {
        when(adminService.getAllUsers()).thenReturn(List.of(
                UserResponse.builder().id(3L).email("attendee@bbticket.vn").role(Role.ATTENDEE).status(UserStatus.ACTIVE).build()
        ));
        when(adminService.updateUserStatus(any(), eq(3L), eq(UserStatus.LOCKED)))
                .thenReturn(UserResponse.builder().id(3L).email("attendee@bbticket.vn").role(Role.ATTENDEE).status(UserStatus.LOCKED).build());

        mockMvc.perform(get("/api/admin/users"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].email").value("attendee@bbticket.vn"));

        mockMvc.perform(patch("/api/admin/users/3/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new UserStatusUpdateRequest(UserStatus.LOCKED))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("LOCKED"));
    }
}
