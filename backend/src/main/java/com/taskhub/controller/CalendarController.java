package com.taskhub.controller;

import com.taskhub.dto.CalendarDtos.CalendarResponse;
import com.taskhub.security.CurrentUser;
import com.taskhub.service.CalendarService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/calendar")
public class CalendarController {

    private final CalendarService calendar;
    private final CurrentUser current;

    public CalendarController(CalendarService calendar, CurrentUser current) {
        this.calendar = calendar;
        this.current = current;
    }

    @GetMapping
    public CalendarResponse month(
            @RequestParam int year,
            @RequestParam int month,
            @RequestHeader(value = "X-Personal-Pin", required = false) String pin) {
        return calendar.eventsForMonth(current.get(), year, month, pin);
    }
}
