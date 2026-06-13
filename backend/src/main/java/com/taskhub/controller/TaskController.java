package com.taskhub.controller;

import com.taskhub.dto.TaskDtos.*;
import com.taskhub.security.CurrentUser;
import com.taskhub.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class TaskController {

    private final TaskService tasks;
    private final CurrentUser current;

    public TaskController(TaskService tasks, CurrentUser current) {
        this.tasks = tasks; this.current = current;
    }

    @GetMapping("/projects/{projectId}/tasks")
    public List<TaskDto> list(@PathVariable Long projectId) {
        return tasks.listByProject(current.get(), projectId);
    }

    @PostMapping("/projects/{projectId}/tasks")
    public TaskDto create(@PathVariable Long projectId,
                          @Valid @RequestBody CreateTaskRequest req) {
        return tasks.create(current.get(), projectId, req);
    }

    @PutMapping("/tasks/{id}")
    public TaskDto update(@PathVariable Long id, @RequestBody UpdateTaskRequest req) {
        return tasks.update(current.get(), id, req);
    }

    @PatchMapping("/tasks/{id}/status")
    public TaskDto move(@PathVariable Long id, @RequestBody MoveStatusRequest req) {
        return tasks.move(current.get(), id, req);
    }

    @DeleteMapping("/tasks/{id}")
    public void delete(@PathVariable Long id) { tasks.delete(current.get(), id); }
}
