package com.bbticket.service;

import com.bbticket.dto.request.CategoryRequest;
import com.bbticket.dto.response.CategoryResponse;
import com.bbticket.dto.response.EventResponse;
import com.bbticket.dto.response.UserResponse;
import com.bbticket.entity.enums.EventStatus;
import com.bbticket.entity.enums.UserStatus;

import java.util.List;

public interface AdminService {

    List<CategoryResponse> getAllCategories();

    CategoryResponse createCategory(CategoryRequest request);

    CategoryResponse updateCategory(Long categoryId, CategoryRequest request);

    CategoryResponse toggleCategory(Long categoryId);

    void deactivateCategory(Long categoryId);

    List<EventResponse> getAllEvents(EventStatus status);

    EventResponse moderateEvent(Long eventId, EventStatus status);

    List<UserResponse> getAllUsers();

    UserResponse updateUserStatus(Long adminId, Long targetUserId, UserStatus status);
}
