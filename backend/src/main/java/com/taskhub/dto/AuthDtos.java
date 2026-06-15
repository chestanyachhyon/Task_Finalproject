package com.taskhub.dto;

import com.taskhub.model.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthDtos {

    public record RegisterRequest(
            @Email @NotBlank String email,
            @NotBlank @Size(min = 6, max = 64) String password,
            @NotBlank String name) {}

    public record LoginRequest(
            @Email @NotBlank String email,
            @NotBlank String password) {}

    /** Google sends the ID token in `credential` */
    public record GoogleLoginRequest(@NotBlank String credential) {}

    public record AuthResponse(String token, UserDto user) {}

    public record UserDto(
            Long id,
            String email,
            String name,
            String avatarUrl,
            String role,
            String subscriptionPlan,
            Integer subscriptionTeamSize,
            java.time.Instant subscriptionExpiresAt) {
        public static UserDto of(User u) {
            return new UserDto(
                    u.getId(),
                    u.getEmail(),
                    u.getName(),
                    u.getAvatarUrl(),
                    u.getRole().name(),
                    u.getSubscriptionPlan() != null ? u.getSubscriptionPlan() : "FREE",
                    u.getSubscriptionTeamSize() != null ? u.getSubscriptionTeamSize() : 3,
                    u.getSubscriptionExpiresAt());
        }
    }
}
