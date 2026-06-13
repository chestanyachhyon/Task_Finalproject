package com.taskhub.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "personal_tasks")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class PersonalTask {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_id")
    private User owner;

    @Column(nullable = false)
    private String title;

    @Column(length = 5000)
    private String notes;        // markdown allowed

    @Enumerated(EnumType.STRING)
    @Column(length = 16, nullable = false)
    @Builder.Default
    private Category category = Category.OTHER;

    @Enumerated(EnumType.STRING)
    @Column(length = 16, nullable = false)
    @Builder.Default
    private Status status = Status.PENDING;

    @Column(name = "due_date")
    private LocalDate dueDate;

    @Enumerated(EnumType.STRING)
    @Column(length = 16, nullable = false)
    @Builder.Default
    private Recurrence recurrence = Recurrence.NONE;

    /** When the next in-app reminder should fire. */
    @Column(name = "reminder_at")
    private Instant reminderAt;

    /** Used by reminder scheduler to avoid double-firing. */
    @Column(name = "last_reminded_at")
    private Instant lastRemindedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist void onCreate() { if (createdAt == null) createdAt = Instant.now(); }

    public enum Category { WORK, HOBBY, HEALTH, LEARNING, OTHER }
    public enum Status   { PENDING, DOING, DONE, ARCHIVED }
    public enum Recurrence { NONE, DAILY, WEEKLY, MONTHLY }
}
