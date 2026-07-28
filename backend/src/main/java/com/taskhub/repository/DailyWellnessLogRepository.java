package com.taskhub.repository;

import com.taskhub.model.DailyWellnessLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface DailyWellnessLogRepository extends JpaRepository<DailyWellnessLog, Long> {
    Optional<DailyWellnessLog> findByUserIdAndLogDate(Long userId, LocalDate logDate);
    List<DailyWellnessLog> findByUserIdAndLogDateBetweenOrderByLogDateAsc(Long userId, LocalDate from, LocalDate to);
    long countByUserIdAndMoodIsNotNull(Long userId);
}
