package com.taskhub.service;

import com.taskhub.dto.PersonalTaskDtos.*;
import com.taskhub.exception.ApiException;
import com.taskhub.model.PersonalTask;
import com.taskhub.model.User;
import com.taskhub.repository.PersonalTaskRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PersonalTaskService {

    private final PersonalTaskRepository repo;
    private final PersonalPinService pinService;

    public PersonalTaskService(PersonalTaskRepository repo, PersonalPinService pinService) {
        this.repo = repo;
        this.pinService = pinService;
    }

    public List<PersonalTaskDto> list(User u, String pin) {
        pinService.requirePin(u, pin);
        return repo.findByOwnerIdOrderByCreatedAtDesc(u.getId())
                .stream().map(PersonalTaskDto::of).toList();
    }

    @Transactional
    public PersonalTaskDto create(User u, String pin, CreatePersonalTaskRequest req) {
        pinService.requirePin(u, pin);
        PersonalTask t = repo.save(PersonalTask.builder()
                .owner(u).title(req.title()).notes(req.notes())
                .category(req.category() == null ? PersonalTask.Category.OTHER : req.category())
                .dueDate(req.dueDate())
                .recurrence(req.recurrence() == null ? PersonalTask.Recurrence.NONE : req.recurrence())
                .reminderAt(req.reminderAt())
                .status(PersonalTask.Status.PENDING)
                .build());
        return PersonalTaskDto.of(t);
    }

    @Transactional
    public PersonalTaskDto update(User u, String pin, Long id, UpdatePersonalTaskRequest req) {
        pinService.requirePin(u, pin);
        PersonalTask t = getOwn(u, id);
        if (req.title() != null) t.setTitle(req.title());
        if (req.notes() != null) t.setNotes(req.notes());
        if (req.category() != null) t.setCategory(req.category());
        if (req.status() != null) t.setStatus(req.status());
        if (req.dueDate() != null) t.setDueDate(req.dueDate());
        if (req.recurrence() != null) t.setRecurrence(req.recurrence());
        if (req.reminderAt() != null) t.setReminderAt(req.reminderAt());
        return PersonalTaskDto.of(repo.save(t));
    }

    @Transactional
    public void delete(User u, String pin, Long id) {
        pinService.requirePin(u, pin);
        repo.delete(getOwn(u, id));
    }

    private PersonalTask getOwn(User u, Long id) {
        PersonalTask t = repo.findById(id).orElseThrow(
                () -> new ApiException(HttpStatus.NOT_FOUND, "Personal task not found"));
        if (!t.getOwner().getId().equals(u.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Not your task");
        }
        return t;
    }
}
