package honzacode.backend.service;

import honzacode.backend.dto.AuthResponse;
import honzacode.backend.dto.RegisterRequest;
import honzacode.backend.entity.AppUser;
import honzacode.backend.entity.Role;
import honzacode.backend.exception.UsernameAlreadyExistsException;
import honzacode.backend.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@Transactional
class AuthServiceTests {

    @Autowired
    private AuthService authService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Test
    void passwordEncoder_isBCrypt() {
        assertThat(passwordEncoder).isInstanceOf(BCryptPasswordEncoder.class);
    }

    @Test
    void register_hashesPasswordAndSavesUser() {
        RegisterRequest request = new RegisterRequest("new_user", "secret123");

        AuthResponse response = authService.register(request);

        assertThat(response.token()).isNotBlank();
        assertThat(response.username()).isEqualTo("new_user");
        assertThat(response.role()).isEqualTo("USER");

        AppUser saved = userRepository.findByUsername("new_user").orElseThrow();
        assertThat(saved.getPasswordHash()).isNotEqualTo("secret123");
        assertThat(passwordEncoder.matches("secret123", saved.getPasswordHash())).isTrue();
        assertThat(saved.getRole()).isEqualTo(Role.USER);
    }

    @Test
    void register_throwsWhenUsernameAlreadyExists() {
        authService.register(new RegisterRequest("duplicate_user", "secret123"));

        assertThatThrownBy(() -> authService.register(new RegisterRequest("duplicate_user", "other123")))
                .isInstanceOf(UsernameAlreadyExistsException.class);
    }
}
