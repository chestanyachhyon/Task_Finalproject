package com.taskhub.dto;

import com.taskhub.model.Task;
import jakarta.validation.constraints.NotBlank;

import java.time.Instant;
import java.time.LocalDate;

public class TaskDtos {

    public record CreateTaskRequest(
            @NotBlank String title,
            String description,
            Task.Priority priority,
            Long assigneeId,
            Long parentId,
            LocalDate dueDate,
            String labels) {}

    public record UpdateTaskRequest(
            String title,
            String description,
            Task.Priority priority,
            Task.Status status,
            Long assigneeId,
            LocalDate dueDate,
            String labels) {}

    public record MoveStatusRequest(Task.Status status, Integer position) {}

    public record TaskDto(
            Long id, Long projectId, String title, String description,
            String status, String priority,
            Long assigneeId, String assigneeName,
            Long reporterId, String reporterName,
            Long parentId, LocalDate dueDate, String labels, Integer position,
            Instant createdAt, Instant updatedAt) {

        public static TaskDto of(Task t) {
            return new TaskDto(
                    t.getId(), t.getProject().getId(), t.getTitle(), t.getDescription(),
                    t.getStatus().name(), t.getPriority().name(),
                    t.getAssignee() == null ? null : t.getAssignee().getId(),
                    t.getAssignee() == null ? null : t.getAssignee().getName(),
                    t.getReporter().getId(), t.getReporter().getName(),
                    t.getParent() == null ? null : t.getParent().getId(),
                    t.getDueDate(), t.getLabels(), t.getPosition(),
                    t.getCreatedAt(), t.getUpdatedAt());
        }
    }
}
