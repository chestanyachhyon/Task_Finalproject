package com.taskhub.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "user_goal_plans")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class UserGoalPlan {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", unique = true)
    private User user;

    @Column(name = "main_goal", length = 500)
    private String mainGoal;

    /** JSON array: [{id, title, completed}] */
    @Column(name = "sub_goals_json", columnDefinition = "TEXT")
    private String subGoalsJson;
}
