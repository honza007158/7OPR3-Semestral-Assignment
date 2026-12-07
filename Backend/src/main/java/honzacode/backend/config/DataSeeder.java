package honzacode.backend.config;

import honzacode.backend.entity.AppUser;
import honzacode.backend.entity.Role;
import honzacode.backend.entity.Task;
import honzacode.backend.repository.TaskRepository;
import honzacode.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;

@Configuration
@RequiredArgsConstructor
public class DataSeeder {

    private final UserRepository userRepository;
    private final TaskRepository taskRepository;
    private final PasswordEncoder passwordEncoder;

    @Bean
    CommandLineRunner seedTestData() {
        return args -> {
            AppUser admin = userRepository.findByUsername("admin")
                    .orElseGet(() -> userRepository.save(AppUser.builder()
                            .username("admin")
                            .passwordHash(passwordEncoder.encode("admin123"))
                            .role(Role.ADMIN)
                            .build()));

            if (taskRepository.findByOwner(admin).isEmpty()) {
                taskRepository.saveAll(List.of(
                        Task.builder()
                                .title("Review project setup")
                                .description("Verify MariaDB schema and JWT configuration")
                                .done(true)
                                .owner(admin)
                                .build(),
                        Task.builder()
                                .title("Prepare demo tasks")
                                .description("Test CRUD endpoints via Swagger or frontend")
                                .done(false)
                                .owner(admin)
                                .build()
                ));
            }
        };
    }
}
