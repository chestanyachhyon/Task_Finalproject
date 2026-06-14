package com.taskhub.dto;

import com.taskhub.model.Task;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;

public class SrsDtos {

    public record SrsImportRequest(
            @NotBlank @Size(max = 200_000) String content,
            Integer defaultDueDays) {}

    public record ParsedRequirementDto(
            String requirementId,
            String title,
            String priority,
            LocalDate dueDate) {}

    public record SrsImportResponse(
            int created,
            List<TaskDtos.TaskDto> tickets,
            List<ParsedRequirementDto> parsed) {}
}
