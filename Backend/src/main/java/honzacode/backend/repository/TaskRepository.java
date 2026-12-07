package honzacode.backend.repository;

import honzacode.backend.entity.AppUser;
import honzacode.backend.entity.Task;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByOwner(AppUser owner);

    List<Task> findByOwnerOrderByCreatedAtDesc(AppUser owner);

    Optional<Task> findByIdAndOwner(Long id, AppUser owner);
}
