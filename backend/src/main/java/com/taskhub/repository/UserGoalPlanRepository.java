package com.taskhub.repository;

import com.taskhub.model.UserGoalPlan;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserGoalPlanRepository extends JpaRepository<UserGoalPlan, Long> {
    Optional<UserGoalPlan> findByUserId(Long userId);
}
