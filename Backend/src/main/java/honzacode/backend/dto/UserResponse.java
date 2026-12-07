package honzacode.backend.dto;

public record UserResponse(
        Long id,
        String username,
        String role
) {
}
