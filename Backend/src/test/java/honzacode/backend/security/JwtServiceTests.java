package honzacode.backend.security;

import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTests {

    private static final String SECRET = "test-secret-key-at-least-32-bytes-long-123456";

    @Test
    void generateTokenAndExtractUsername_returnsOriginalSubject() {
        JwtService jwtService = new JwtService(SECRET, 60_000L);

        String token = jwtService.generateToken("alice");

        assertThat(token).isNotBlank();
        assertThat(jwtService.extractUsername(token)).isEqualTo("alice");
    }

    @Test
    void extractUsername_throwsOnTamperedToken() {
        JwtService jwtService = new JwtService(SECRET, 60_000L);
        String token = jwtService.generateToken("alice") + "tampered";

        assertThatThrownBy(() -> jwtService.extractUsername(token))
                .isInstanceOf(JwtException.class);
    }

    @Test
    void extractUsername_throwsOnExpiredToken() {
        JwtService jwtService = new JwtService(SECRET, -1_000L);
        String expiredToken = jwtService.generateToken("alice");

        assertThatThrownBy(() -> jwtService.extractUsername(expiredToken))
                .isInstanceOf(JwtException.class);
    }
}
