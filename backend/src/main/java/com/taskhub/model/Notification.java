package com.taskhub.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity
@Table(name = "notifications")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Notification {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(length = 32, nullable = false)
    private Type type;

    @Column(nullable = false)
    private String title;

    @Column(length = 1000)
    private String body;

    @Column(length = 512)
    private String link;          // e.g. /projects/1/tasks/5

    @Column(nullable = false)
    @Builder.Default
    private boolean read = false;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist void onCreate() { if (createdAt == null) createdAt = Instant.now(); }

    public enum Type {
        TASK_ASSIGNED, TASK_UPDATED, TASK_COMMENT,
        TASK_DUE_SOON, TASK_OVERDUE, SRS_TICKETS_CREATED,
        PROJECT_INVITE, PROJECT_CHAT, PERSONAL_REMINDER, SYSTEM
    }
}
