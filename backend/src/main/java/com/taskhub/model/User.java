package com.taskhub.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity
@Table(name = "users", uniqueConstraints = {
        @UniqueConstraint(columnNames = "email")
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class User {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String email;

    @Column(name = "password_hash")
    private String passwordHash;            // null for Google-only accounts

    private String name;

    @Column(name = "google_id")
    private String googleId;

    @Column(name = "avatar_url", length = 1024)
    private String avatarUrl;

    /** Bcrypt hash of 4–6 digit PIN protecting personal tasks. */
    @Column(name = "personal_pin_hash")
    private String personalPinHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    @Builder.Default
    private Role role = Role.USER;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "subscription_plan", length = 16)
    @Builder.Default
    private String subscriptionPlan = "FREE";

    @Column(name = "subscription_team_size")
    @Builder.Default
    private Integer subscriptionTeamSize = 3;

    @Column(name = "subscription_expires_at")
    private Instant subscriptionExpiresAt;

    @Column(name = "last_login_at")
    private Instant lastLoginAt;

    /** Sign-up intent: personal tasks only, or team/organization features. */
    @Enumerated(EnumType.STRING)
    @Column(name = "account_type", nullable = false, length = 16)
    @Builder.Default
    private AccountType accountType = AccountType.PERSONAL;

    @PrePersist void onCreate() { if (createdAt == null) createdAt = Instant.now(); }

    public enum Role { USER, ADMIN }

    public enum AccountType { PERSONAL, ORGANIZATION }
}
