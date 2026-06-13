package com.taskhub.controller;

import com.taskhub.dto.NotificationDtos.NotificationDto;
import com.taskhub.security.CurrentUser;
import com.taskhub.service.NotificationService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService svc;
    private final CurrentUser current;

    public NotificationController(NotificationService svc, CurrentUser current) {
        this.svc = svc; this.current = current;
    }

    @GetMapping
    public List<NotificationDto> list(@RequestParam(defaultValue = "false") boolean unreadOnly) {
        return svc.list(current.get(), unreadOnly).stream().map(NotificationDto::of).toList();
    }

    @GetMapping("/unread-count")
    public Map<String, Long> unreadCount() {
        return Map.of("count", svc.unreadCount(current.get()));
    }

    @PatchMapping("/{id}/read")
    public void markRead(@PathVariable Long id) { svc.markRead(current.get(), id); }

    @PostMapping("/read-all")
    public Map<String, Integer> markAll() {
        return Map.of("updated", svc.markAllRead(current.get()));
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) { svc.delete(current.get(), id); }
}
