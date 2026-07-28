package com.taskhub.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "daily_wellness_logs", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"user_id", "log_date"})
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class DailyWellnessLog {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "log_date", nullable = false)
    private LocalDate logDate;

    @Column(name = "water_done", nullable = false)
    @Builder.Default
    private boolean waterDone = false;

    @Column(name = "exercise_done", nullable = false)
    @Builder.Default
    private boolean exerciseDone = false;

    @Column(name = "reading_done", nullable = false)
    @Builder.Default
    private boolean readingDone = false;

    @Column(name = "meditation_done", nullable = false)
    @Builder.Default
    private boolean meditationDone = false;

    @Enumerated(EnumType.STRING)
    @Column(length = 16)
    private Mood mood;

    @Column(name = "time_spent_minutes")
    @Builder.Default
    private int timeSpentMinutes = 0;

    public enum Mood { HAPPY, GOOD, NEUTRAL, SAD }
}
