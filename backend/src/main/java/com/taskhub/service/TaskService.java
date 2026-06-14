package com.taskhub.service;

import com.taskhub.dto.TaskDtos.*;
import com.taskhub.exception.ApiException;
import com.taskhub.model.Notification;
import com.taskhub.model.Project;
import com.taskhub.model.Task;
import com.taskhub.model.User;
import com.taskhub.repository.TaskRepository;
import com.taskhub.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TaskService {

    private final TaskRepository tasks;
    private final UserRepository users;
    private final ProjectService projectService;
    private final NotificationService notifications;

    public TaskService(TaskRepository tasks, UserRepository users,
                       ProjectService projectService, NotificationService notifications) {
        this.tasks = tasks; this.users = users;
        this.projectService = projectService; this.notifications = notifications;
    }

    @Transactional(readOnly = true)
    public List<TaskDto> listByProject(User u, Long projectId) {
        Project p = projectService.getOrThrow(projectId);
        projectService.requireMember(u, p);
        return tasks.findByProjectIdOrderByStatusAscPositionAsc(projectId)
                .stream().map(TaskDto::of).toList();
    }

    @Transactional
    public TaskDto create(User u, Long projectId, CreateTaskRequest req) {
        Project p = projectService.getOrThrow(projectId);
        projectService.requireMember(u, p);
        User assignee = req.assigneeId() == null ? null :
                users.findById(req.assigneeId()).orElse(null);
        Task parent = req.parentId() == null ? null :
                tasks.findById(req.parentId()).orElse(null);

        Task t = tasks.save(Task.builder()
                .project(p).title(req.title()).description(req.description())
                .priority(req.priority() == null ? Task.Priority.MEDIUM : req.priority())
                .assignee(assignee).reporter(u).parent(parent)
                .dueDate(req.dueDate()).labels(req.labels())
                .status(Task.Status.TODO)
                .position((int) tasks.countByProjectId(projectId))
                .build());

        if (assignee != null && !assignee.getId().equals(u.getId())) {
            notifications.notify(assignee, Notification.Type.TASK_ASSIGNED,
                    "Assigned: " + t.getTitle(),
                    u.getName() + " assigned you a task in " + p.getName(),
                    "/projects/" + p.getId() + "/tasks/" + t.getId());
        }
        return TaskDto.of(t);
    }

    public Task getOrThrow(Long id) {
        return tasks.findById(id).orElseThrow(
                () -> new ApiException(HttpStatus.NOT_FOUND, "Task not found"));
    }

    @Transactional
    public TaskDto update(User u, Long id, UpdateTaskRequest req) {
        Task t = getOrThrow(id);
        projectService.requireMember(u, t.getProject());

        if (req.title() != null) t.setTitle(req.title());
        if (req.description() != null) t.setDescription(req.description());
        if (req.priority() != null) t.setPriority(req.priority());
        if (req.status() != null) t.setStatus(req.status());
        if (req.dueDate() != null) t.setDueDate(req.dueDate());
        if (req.labels() != null) t.setLabels(req.labels());

        if (req.assigneeId() != null) {
            User assignee = users.findById(req.assigneeId()).orElse(null);
            boolean changed = t.getAssignee() == null ||
                    !t.getAssignee().getId().equals(req.assigneeId());
            t.setAssignee(assignee);
            if (changed && assignee != null && !assignee.getId().equals(u.getId())) {
                notifications.notify(assignee, Notification.Type.TASK_ASSIGNED,
                        "Assigned: " + t.getTitle(),
                        u.getName() + " assigned you a task",
                        "/projects/" + t.getProject().getId() + "/tasks/" + t.getId());
            }
        }
        return TaskDto.of(tasks.save(t));
    }

    @Transactional
    public TaskDto move(User u, Long id, MoveStatusRequest req) {
        Task t = getOrThrow(id);
        projectService.requireMember(u, t.getProject());
        if (req.status() != null) t.setStatus(req.status());
        if (req.position() != null) t.setPosition(req.position());
        return TaskDto.of(tasks.save(t));
    }

    @Transactional
    public void delete(User u, Long id) {
        Task t = getOrThrow(id);
        projectService.requireOwner(u, t.getProject());
        tasks.delete(t);
    }
}
