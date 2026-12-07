package honzacode.backend.security;

import honzacode.backend.entity.AppUser;
import honzacode.backend.entity.Role;
import honzacode.backend.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@SpringBootTest
@Transactional
class UserDetailsServiceImplTests {

    @Autowired
    private UserDetailsServiceImpl userDetailsService;

    @Autowired
    private UserRepository userRepository;

    @Test
    void loadUserByUsername_returnsUserDetailsWithRole() {
        userRepository.save(AppUser.builder()
                .username("security_user")
                .passwordHash("$2a$10$hashedpasswordvalue")
                .role(Role.ADMIN)
                .build());

        UserDetails details = userDetailsService.loadUserByUsername("security_user");

        assertThat(details.getUsername()).isEqualTo("security_user");
        assertThat(details.getPassword()).isEqualTo("$2a$10$hashedpasswordvalue");
        assertThat(details.getAuthorities())
                .extracting("authority")
                .containsExactly("ROLE_ADMIN");
    }

    @Test
    void loadUserByUsername_throwsWhenNotFound() {
        assertThatThrownBy(() -> userDetailsService.loadUserByUsername("nonexistent_user"))
                .isInstanceOf(UsernameNotFoundException.class);
    }
}
