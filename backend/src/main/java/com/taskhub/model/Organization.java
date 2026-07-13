package com.taskhub.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "organizations")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Organization {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_id")
    private User owner;

    @Column(name = "subscription_plan", nullable = false, length = 16)
    @Builder.Default
    private String subscriptionPlan = "FREE";

    @Column(name = "seat_limit", nullable = false)
    @Builder.Default
    private int seatLimit = 3;

    @Column(name = "subscription_expires_at")
    private Instant subscriptionExpiresAt;

    /** Shareable code for members to join this organization at signup. */
    @Column(name = "join_code", unique = true, length = 16)
    private String joinCode;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist void onCreate() { if (createdAt == null) createdAt = Instant.now(); }
}
