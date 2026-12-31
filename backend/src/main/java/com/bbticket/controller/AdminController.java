package com.bbticket.controller;

import com.bbticket.dto.request.CategoryRequest;
import com.bbticket.dto.request.EventStatusUpdateRequest;
import com.bbticket.dto.request.UserStatusUpdateRequest;
import com.bbticket.dto.response.ApiResponse;
import com.bbticket.dto.response.CategoryResponse;
import com.bbticket.dto.response.EventResponse;
import com.bbticket.dto.response.UserResponse;
import com.bbticket.entity.enums.EventStatus;
import com.bbticket.security.UserPrincipal;
import com.bbticket.service.AdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@Tag(name = "Admin Management", description = "Quản trị danh mục, kiểm duyệt sự kiện công khai và tài khoản người dùng")
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/categories")
    @Operation(summary = "Danh sách toàn bộ danh mục sự kiện (bao gồm danh mục đang ẩn)")
    public ResponseEntity<ApiResponse<List<CategoryResponse>>> getAllCategories() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getAllCategories()));
    }

    @PostMapping("/categories")
    @Operation(summary = "Tạo danh mục sự kiện mới")
    public ResponseEntity<ApiResponse<CategoryResponse>> createCategory(
            @Valid @RequestBody CategoryRequest request
    ) {
        CategoryResponse created = adminService.createCategory(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Tạo danh mục thành công", created));
    }

    @PutMapping("/categories/{id}")
    @Operation(summary = "Cập nhật thông tin danh mục sự kiện")
    public ResponseEntity<ApiResponse<CategoryResponse>> updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody CategoryRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Cập nhật danh mục thành công", adminService.updateCategory(id, request)));
    }

    @PatchMapping("/categories/{id}/toggle")
    @Operation(summary = "Bật hoặc ẩn trạng thái hiển thị của danh mục")
    public ResponseEntity<ApiResponse<CategoryResponse>> toggleCategory(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Cập nhật trạng thái danh mục thành công", adminService.toggleCategory(id)));
    }

    @DeleteMapping("/categories/{id}")
    @Operation(summary = "Vô hiệu hóa danh mục sự kiện")
    public ResponseEntity<ApiResponse<Void>> deactivateCategory(@PathVariable Long id) {
        adminService.deactivateCategory(id);
        return ResponseEntity.ok(ApiResponse.ok("Đã ẩn danh mục thành công", null));
    }

    @GetMapping("/events")
    @Operation(summary = "Xem danh sách tất cả sự kiện để kiểm duyệt")
    public ResponseEntity<ApiResponse<List<EventResponse>>> getAllEvents(
            @RequestParam(required = false) EventStatus status
    ) {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getAllEvents(status)));
    }

    @PatchMapping("/events/{id}/status")
    @Operation(summary = "Phê duyệt hoặc từ chối sự kiện công khai")
    public ResponseEntity<ApiResponse<EventResponse>> moderateEvent(
            @PathVariable Long id,
            @Valid @RequestBody EventStatusUpdateRequest request
    ) {
        EventResponse updated = adminService.moderateEvent(id, request.getStatus());
        return ResponseEntity.ok(ApiResponse.ok("Cập nhật trạng thái sự kiện thành công", updated));
    }

    @GetMapping("/users")
    @Operation(summary = "Danh sách tài khoản người dùng toàn hệ thống")
    public ResponseEntity<ApiResponse<List<UserResponse>>> getAllUsers() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getAllUsers()));
    }

    @PatchMapping("/users/{id}/status")
    @Operation(summary = "Khóa hoặc mở khóa tài khoản người dùng")
    public ResponseEntity<ApiResponse<UserResponse>> updateUserStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody UserStatusUpdateRequest request
    ) {
        Long adminId = principal != null ? principal.getId() : null;
        UserResponse updated = adminService.updateUserStatus(adminId, id, request.getStatus());
        return ResponseEntity.ok(ApiResponse.ok("Cập nhật trạng thái tài khoản thành công", updated));
    }
}
