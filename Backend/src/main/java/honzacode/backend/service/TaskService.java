package honzacode.backend.service;

import honzacode.backend.dto.TaskRequest;
import honzacode.backend.dto.TaskResponse;
import honzacode.backend.entity.AppUser;
import honzacode.backend.entity.Task;
import honzacode.backend.exception.TaskNotFoundException;
import honzacode.backend.repository.TaskRepository;
import honzacode.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<TaskResponse> list(String username) {
        AppUser owner = findOwner(username);
        return taskRepository.findByOwnerOrderByCreatedAtDesc(owner).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public TaskResponse create(String username, TaskRequest request) {
        AppUser owner = findOwner(username);
        Task task = Task.builder()
                .title(request.title())
                .description(request.description())
                .done(request.done())
                .owner(owner)
                .build();
        return toResponse(taskRepository.save(task));
    }

    @Transactional
    public TaskResponse update(String username, Long id, TaskRequest request) {
        AppUser owner = findOwner(username);
        Task task = taskRepository.findByIdAndOwner(id, owner)
                .orElseThrow(() -> new TaskNotFoundException(id));

        task.setTitle(request.title());
        task.setDescription(request.description());
        task.setDone(request.done());
        return toResponse(taskRepository.save(task));
    }

    @Transactional
    public void delete(String username, Long id) {
        AppUser owner = findOwner(username);
        Task task = taskRepository.findByIdAndOwner(id, owner)
                .orElseThrow(() -> new TaskNotFoundException(id));
        taskRepository.delete(task);
    }

    private AppUser findOwner(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));
    }

    private TaskResponse toResponse(Task task) {
        return new TaskResponse(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.isDone(),
                task.getCreatedAt()
        );
    }
}
