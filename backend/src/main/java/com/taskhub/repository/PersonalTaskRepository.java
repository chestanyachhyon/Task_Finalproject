package com.taskhub.repository;

import com.taskhub.model.PersonalTask;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public interface PersonalTaskRepository extends JpaRepository<PersonalTask, Long> {
    List<PersonalTask> findByOwnerIdOrderByCreatedAtDesc(Long ownerId);
    List<PersonalTask> findByReminderAtLessThanEqualAndStatusNot(Instant cutoff, PersonalTask.Status status);
    List<PersonalTask> findByOwnerIdAndDueDateBetweenOrderByDueDateAsc(
            Long ownerId, LocalDate from, LocalDate to);
}
