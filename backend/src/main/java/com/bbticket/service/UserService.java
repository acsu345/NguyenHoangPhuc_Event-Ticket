package com.bbticket.service;

import com.bbticket.dto.request.UpdateProfileRequest;
import com.bbticket.dto.response.UserResponse;

public interface UserService {

    UserResponse getCurrentUserProfile(Long userId);

    UserResponse updateCurrentUserProfile(Long userId, UpdateProfileRequest request);
}
