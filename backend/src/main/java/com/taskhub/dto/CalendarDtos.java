package com.taskhub.dto;

import com.taskhub.model.ChatMessage;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public class CalendarDtos {

    public record CalendarEventDto(
            Long id,
            String title,
            LocalDate date,
            String type,
            String status,
            Long projectId,
            String projectKey,
            String projectName,
            String link) {}

    public record CalendarResponse(LocalDate from, LocalDate to, List<CalendarEventDto> events) {}
}
