package com.taskhub.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "user_preferences")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class UserPreferences {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", unique = true)
    private User user;

    @Column(nullable = false, length = 16)
    @Builder.Default
    private String theme = "DARK";

    @Column(name = "dashboard_layout", nullable = false, length = 16)
    @Builder.Default
    private String dashboardLayout = "COMFORTABLE";

    /** JSON array of enabled widget ids */
    @Column(name = "widgets_json", length = 512)
    @Builder.Default
    private String widgetsJson = "[\"tasks\",\"habits\",\"mood\",\"analytics\",\"streak\",\"gamification\"]";

    /** JSON map of category -> hex color */
    @Column(name = "task_colors_json", length = 1024)
    @Builder.Default
    private String taskColorsJson = "{\"ACCENT\":\"#6366f1\",\"WORK\":\"#3b82f6\",\"HOBBY\":\"#ec4899\",\"HEALTH\":\"#10b981\",\"LEARNING\":\"#f59e0b\",\"OTHER\":\"#64748b\"}";
}
