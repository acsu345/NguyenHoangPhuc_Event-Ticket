package com.bbticket.service;

import com.bbticket.dto.request.LoginRequest;
import com.bbticket.dto.request.RegisterRequest;
import com.bbticket.dto.response.AuthResponse;
import com.bbticket.entity.User;
import com.bbticket.entity.enums.Role;
import com.bbticket.entity.enums.UserStatus;
import com.bbticket.exception.BadRequestException;
import com.bbticket.repository.UserRepository;
import com.bbticket.security.JwtTokenProvider;
import com.bbticket.security.UserPrincipal;
import com.bbticket.service.impl.AuthServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtTokenProvider jwtTokenProvider;

    @InjectMocks
    private AuthServiceImpl authService;

    @Test
    void register_newAttendee_returnsTokenAndUser() {
        RegisterRequest req = RegisterRequest.builder()
                .fullName("Trần Minh Anh")
                .email("MinhAnh@BBTicket.vn")
                .password("secret123")
                .phone("0901234567")
                .role(Role.ATTENDEE)
                .build();

        when(userRepository.existsByEmailIgnoreCase("minhanh@bbticket.vn")).thenReturn(false);
        when(passwordEncoder.encode("secret123")).thenReturn("$2a$10$encoded");
        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(10L);
            return u;
        });
        when(jwtTokenProvider.generateToken(any(UserPrincipal.class))).thenReturn("jwt-abc");
        when(jwtTokenProvider.getExpirationMs()).thenReturn(86400000L);

        AuthResponse res = authService.register(req);

        assertThat(res.getAccessToken()).isEqualTo("jwt-abc");
        assertThat(res.getUser().getEmail()).isEqualTo("minhanh@bbticket.vn");
        assertThat(res.getUser().getRole()).isEqualTo(Role.ATTENDEE);
    }

    @Test
    void register_duplicateEmail_throwsBadRequest() {
        RegisterRequest req = RegisterRequest.builder()
                .fullName("User")
                .email("dup@bbticket.vn")
                .password("123456")
                .build();

        when(userRepository.existsByEmailIgnoreCase("dup@bbticket.vn")).thenReturn(true);

        assertThatThrownBy(() -> authService.register(req))
                .isInstanceOf(BadRequestException.class)
                .hasMessage("Email đã được sử dụng");
    }

    @Test
    void register_adminRole_throwsBadRequest() {
        RegisterRequest req = RegisterRequest.builder()
                .fullName("Hacker")
                .email("hacker@bbticket.vn")
                .password("123456")
                .role(Role.ADMIN)
                .build();

        when(userRepository.existsByEmailIgnoreCase("hacker@bbticket.vn")).thenReturn(false);

        assertThatThrownBy(() -> authService.register(req))
                .isInstanceOf(BadRequestException.class)
                .hasMessage("Không thể tự đăng ký với vai trò ADMIN");
    }

    @Test
    void login_validCredentials_returnsToken() {
        User user = User.builder()
                .id(2L)
                .fullName("Organizer")
                .email("organizer@bbticket.vn")
                .passwordHash("hashed")
                .role(Role.ORGANIZER)
                .status(UserStatus.ACTIVE)
                .build();
        UserPrincipal principal = new UserPrincipal(user);

        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                .thenReturn(new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities()));
        when(userRepository.findById(2L)).thenReturn(Optional.of(user));
        when(jwtTokenProvider.generateToken(principal)).thenReturn("org-jwt");
        when(jwtTokenProvider.getExpirationMs()).thenReturn(86400000L);

        AuthResponse res = authService.login(new LoginRequest("organizer@bbticket.vn", "123456"));

        assertThat(res.getAccessToken()).isEqualTo("org-jwt");
        assertThat(res.getUser().getRole()).isEqualTo(Role.ORGANIZER);
    }
}
