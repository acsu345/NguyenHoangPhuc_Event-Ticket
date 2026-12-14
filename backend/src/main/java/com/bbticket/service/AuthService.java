package com.bbticket.service;

import com.bbticket.dto.request.LoginRequest;
import com.bbticket.dto.request.RegisterRequest;
import com.bbticket.dto.response.AuthResponse;

public interface AuthService {

    AuthResponse register(RegisterRequest request);

    AuthResponse login(LoginRequest request);
}
