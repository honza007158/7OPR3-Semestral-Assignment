package honzacode.backend.repository;

import honzacode.backend.entity.AppUser;
import honzacode.backend.entity.Role;
import honzacode.backend.entity.Task;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@Transactional
class RepositoryTests {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TaskRepository taskRepository;

    @Test
    void findByUsername_returnsSavedUser() {
        AppUser user = userRepository.save(AppUser.builder()
                .username("repo_test_user")
                .passwordHash("hashed_pw")
                .role(Role.USER)
                .build());

        Optional<AppUser> found = userRepository.findByUsername("repo_test_user");

        assertThat(found).isPresent();
        assertThat(found.get().getId()).isEqualTo(user.getId());
        assertThat(found.get().getRole()).isEqualTo(Role.USER);
    }

    @Test
    void findByOwner_returnsOnlyOwnersTasks() {
        AppUser owner = userRepository.save(AppUser.builder()
                .username("owner_user")
                .passwordHash("hashed_pw")
                .role(Role.USER)
                .build());
        AppUser other = userRepository.save(AppUser.builder()
                .username("other_user")
                .passwordHash("hashed_pw")
                .role(Role.USER)
                .build());

        Task ownersTask = taskRepository.save(Task.builder()
                .title("My task")
                .description("Details")
                .done(false)
                .owner(owner)
                .build());
        taskRepository.save(Task.builder()
                .title("Other task")
                .done(true)
                .owner(other)
                .build());

        List<Task> tasks = taskRepository.findByOwner(owner);

        assertThat(tasks).hasSize(1);
        assertThat(tasks.get(0).getId()).isEqualTo(ownersTask.getId());
        assertThat(tasks.get(0).getTitle()).isEqualTo("My task");
        assertThat(tasks.get(0).getCreatedAt()).isNotNull();
    }
}
