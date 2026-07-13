package com.taskhub.dto;

import com.taskhub.model.User;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthDtos {

    public record RegisterRequest(
            @Email @NotBlank String email,
            @NotBlank @Size(min = 6, max = 64) String password,
            @NotBlank String name,
            @NotBlank String accountType,
            String organizationCode,
            String inviteToken) {}

    public record OrgCodePreviewDto(String organizationName, String plan, boolean valid) {}

    public record LoginRequest(
            @Email @NotBlank String email,
            @NotBlank String password) {}

    /** Google sends the ID token in `credential` */
    public record GoogleLoginRequest(@NotBlank String credential) {}

    public record ForgotPasswordRequest(@Email @NotBlank String email) {}

    public record ForgotPasswordResponse(String message, boolean emailSent) {}

    public record ChangePasswordRequest(
            @NotBlank String currentPassword,
            @NotBlank @Size(min = 6, max = 64) String newPassword) {}

    public record UpdateProfileRequest(
            @NotBlank @Size(max = 100) String name,
            @Size(max = 1024) String avatarUrl) {}

    public record AuthResponse(String token, UserDto user) {}

    public record UserDto(
            Long id,
            String email,
            String name,
            String avatarUrl,
            String role,
            boolean hasPassword,
            String subscriptionPlan,
            Integer subscriptionTeamSize,
            java.time.Instant subscriptionExpiresAt,
            boolean canAccessOrganization,
            String orgRole,
            String accountType) {
        public static UserDto of(User u) {
            return of(u, false, null);
        }

        public static UserDto of(User u, boolean canAccessOrganization, String orgRole) {
            String accountType = u.getAccountType() != null
                    ? u.getAccountType().name()
                    : "PERSONAL";
            return new UserDto(
                    u.getId(),
                    u.getEmail(),
                    u.getName(),
                    u.getAvatarUrl(),
                    u.getRole().name(),
                    u.getPasswordHash() != null,
                    u.getSubscriptionPlan() != null ? u.getSubscriptionPlan() : "FREE",
                    u.getSubscriptionTeamSize() != null ? u.getSubscriptionTeamSize() : 3,
                    u.getSubscriptionExpiresAt(),
                    canAccessOrganization,
                    orgRole,
                    accountType);
        }
    }
}
