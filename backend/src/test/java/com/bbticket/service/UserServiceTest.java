package com.bbticket.service;

import com.bbticket.dto.request.UpdateProfileRequest;
import com.bbticket.dto.response.UserResponse;
import com.bbticket.entity.User;
import com.bbticket.entity.enums.Role;
import com.bbticket.entity.enums.UserStatus;
import com.bbticket.repository.UserRepository;
import com.bbticket.service.impl.UserServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private UserServiceImpl userService;

    @Test
    void updateCurrentUserProfile_updatesFields() {
        User existing = User.builder()
                .id(3L)
                .fullName("Tên Cũ")
                .email("attendee@bbticket.vn")
                .passwordHash("hash")
                .phone("0901000003")
                .role(Role.ATTENDEE)
                .status(UserStatus.ACTIVE)
                .build();

        when(userRepository.findById(3L)).thenReturn(Optional.of(existing));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        UpdateProfileRequest req = UpdateProfileRequest.builder()
                .fullName("Nguyễn Minh Anh")
                .phone("0909999888")
                .build();

        UserResponse res = userService.updateCurrentUserProfile(3L, req);

        assertThat(res.getFullName()).isEqualTo("Nguyễn Minh Anh");
        assertThat(res.getPhone()).isEqualTo("0909999888");
    }
}
