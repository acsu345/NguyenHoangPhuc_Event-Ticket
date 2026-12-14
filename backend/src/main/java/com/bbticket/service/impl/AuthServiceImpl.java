package com.bbticket.service.impl;

import com.bbticket.dto.request.LoginRequest;
import com.bbticket.dto.request.RegisterRequest;
import com.bbticket.dto.response.AuthResponse;
import com.bbticket.dto.response.UserResponse;
import com.bbticket.entity.User;
import com.bbticket.entity.enums.Role;
import com.bbticket.entity.enums.UserStatus;
import com.bbticket.exception.BadRequestException;
import com.bbticket.exception.UnauthorizedException;
import com.bbticket.repository.UserRepository;
import com.bbticket.security.JwtTokenProvider;
import com.bbticket.security.UserPrincipal;
import com.bbticket.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new BadRequestException("Email đã được sử dụng");
        }

        Role targetRole = request.getRole() != null ? request.getRole() : Role.ATTENDEE;
        if (targetRole == Role.ADMIN) {
            throw new BadRequestException("Không thể tự đăng ký với vai trò ADMIN");
        }

        User user = User.builder()
                .fullName(request.getFullName().trim())
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone() != null ? request.getPhone().trim() : null)
                .role(targetRole)
                .status(UserStatus.ACTIVE)
                .build();

        User savedUser = userRepository.save(user);
        UserPrincipal principal = new UserPrincipal(savedUser);
        String token = jwtTokenProvider.generateToken(principal);

        return AuthResponse.builder()
                .accessToken(token)
                .expiresInMs(jwtTokenProvider.getExpirationMs())
                .user(UserResponse.from(savedUser))
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.getPassword())
        );

        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new UnauthorizedException("Không tìm thấy thông tin tài khoản"));

        String token = jwtTokenProvider.generateToken(principal);
        return AuthResponse.builder()
                .accessToken(token)
                .expiresInMs(jwtTokenProvider.getExpirationMs())
                .user(UserResponse.from(user))
                .build();
    }
}
