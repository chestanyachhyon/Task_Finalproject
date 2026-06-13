package com.taskhub.dto;

import com.taskhub.model.PersonalTask;
import jakarta.validation.constraints.NotBlank;

import java.time.Instant;
import java.time.LocalDate;

public class PersonalTaskDtos {

    public record CreatePersonalTaskRequest(
            @NotBlank String title,
            String notes,
            PersonalTask.Category category,
            LocalDate dueDate,
            PersonalTask.Recurrence recurrence,
            Instant reminderAt) {}

    public record UpdatePersonalTaskRequest(
            String title, String notes,
            PersonalTask.Category category,
            PersonalTask.Status status,
            LocalDate dueDate,
            PersonalTask.Recurrence recurrence,
            Instant reminderAt) {}

    public record PersonalTaskDto(
            Long id, String title, String notes, String category, String status,
            LocalDate dueDate, String recurrence, Instant reminderAt, Instant createdAt) {

        public static PersonalTaskDto of(PersonalTask t) {
            return new PersonalTaskDto(t.getId(), t.getTitle(), t.getNotes(),
                    t.getCategory().name(), t.getStatus().name(),
                    t.getDueDate(), t.getRecurrence().name(),
                    t.getReminderAt(), t.getCreatedAt());
        }
    }
}
