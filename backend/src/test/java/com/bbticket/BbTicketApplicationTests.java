package com.bbticket;

import com.bbticket.entity.User;
import com.bbticket.entity.enums.Role;
import com.bbticket.security.JwtTokenProvider;
import com.bbticket.security.UserPrincipal;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThat;

class BbTicketApplicationTests {

    @Test
    void jwtTokenProvider_generatesAndValidatesToken() {
        JwtTokenProvider provider = new JwtTokenProvider();
        ReflectionTestUtils.setField(
                provider,
                "jwtSecret",
                "bbticket-test-secret-key-with-at-least-32-characters-for-hmac"
        );
        ReflectionTestUtils.setField(provider, "jwtExpirationMs", 3600000L);
        ReflectionTestUtils.invokeMethod(provider, "init");

        User user = User.builder()
                .id(42L)
                .fullName("Nguyễn Hoàng Phúc")
                .email("phuc@bbticket.vn")
                .passwordHash("hashed")
                .role(Role.ORGANIZER)
                .build();

        String token = provider.generateToken(new UserPrincipal(user));

        assertThat(provider.validateToken(token)).isTrue();
        assertThat(provider.getUserIdFromToken(token)).isEqualTo(42L);
    }
}
