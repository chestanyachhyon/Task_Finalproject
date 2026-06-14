package com.taskhub.controller;

import com.taskhub.dto.PersonalTaskDtos.*;
import com.taskhub.security.CurrentUser;
import com.taskhub.service.PersonalTaskService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/personal-tasks")
public class PersonalTaskController {

    private final PersonalTaskService svc;
    private final CurrentUser current;

    public PersonalTaskController(PersonalTaskService svc, CurrentUser current) {
        this.svc = svc; this.current = current;
    }

    @GetMapping
    public List<PersonalTaskDto> list(
            @RequestHeader(value = "X-Personal-Pin", required = false) String pin) {
        return svc.list(current.get(), pin);
    }

    @PostMapping
    public PersonalTaskDto create(
            @RequestHeader(value = "X-Personal-Pin", required = false) String pin,
            @Valid @RequestBody CreatePersonalTaskRequest req) {
        return svc.create(current.get(), pin, req);
    }

    @PutMapping("/{id}")
    public PersonalTaskDto update(
            @PathVariable Long id,
            @RequestHeader(value = "X-Personal-Pin", required = false) String pin,
            @RequestBody UpdatePersonalTaskRequest req) {
        return svc.update(current.get(), pin, id, req);
    }

    @DeleteMapping("/{id}")
    public void delete(
            @PathVariable Long id,
            @RequestHeader(value = "X-Personal-Pin", required = false) String pin) {
        svc.delete(current.get(), pin, id);
    }
}
