package com.taskhub.service;

import com.taskhub.dto.CalendarDtos.CalendarEventDto;
import com.taskhub.dto.CalendarDtos.CalendarResponse;
import com.taskhub.model.PersonalTask;
import com.taskhub.model.Task;
import com.taskhub.model.User;
import com.taskhub.repository.PersonalTaskRepository;
import com.taskhub.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class CalendarService {

    private final TaskRepository tasks;
    private final PersonalTaskRepository personalTasks;
    private final PersonalPinService pinService;

    public CalendarService(TaskRepository tasks, PersonalTaskRepository personalTasks,
                           PersonalPinService pinService) {
        this.tasks = tasks;
        this.personalTasks = personalTasks;
        this.pinService = pinService;
    }

    @Transactional(readOnly = true)
    public CalendarResponse eventsForMonth(User u, int year, int month, String pinHeader) {
        YearMonth ym = YearMonth.of(year, month);
        LocalDate from = ym.atDay(1);
        LocalDate to = ym.atEndOfMonth();
        return eventsBetween(u, from, to, pinHeader);
    }

    @Transactional(readOnly = true)
    public CalendarResponse eventsBetween(User u, LocalDate from, LocalDate to, String pinHeader) {
        List<CalendarEventDto> events = new ArrayList<>();

        for (Task t : tasks.findDueDatesForUser(u.getId(), from, to)) {
            events.add(new CalendarEventDto(
                    t.getId(),
                    t.getTitle(),
                    t.getDueDate(),
                    "PROJECT_TASK",
                    t.getStatus().name(),
                    t.getProject().getId(),
                    t.getProject().getKey(),
                    t.getProject().getName(),
                    "/projects/" + t.getProject().getId()));
        }

        if (pinService.isPinSet(u)) {
            try {
                pinService.requirePin(u, pinHeader);
                for (PersonalTask pt : personalTasks.findByOwnerIdAndDueDateBetweenOrderByDueDateAsc(
                        u.getId(), from, to)) {
                    events.add(new CalendarEventDto(
                            pt.getId(),
                            pt.getTitle(),
                            pt.getDueDate(),
                            "PERSONAL_TASK",
                            pt.getStatus().name(),
                            null,
                            null,
                            "Personal",
                            "/personal"));
                }
            } catch (Exception ignored) {
                // personal deadlines hidden until PIN unlocked
            }
        }

        events.sort(Comparator.comparing(CalendarEventDto::date).thenComparing(CalendarEventDto::title));
        return new CalendarResponse(from, to, events);
    }
}
