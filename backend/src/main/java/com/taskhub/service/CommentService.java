package com.taskhub.service;

import com.taskhub.dto.CommentDtos.*;
import com.taskhub.exception.ApiException;
import com.taskhub.model.Comment;
import com.taskhub.model.Notification;
import com.taskhub.model.Task;
import com.taskhub.model.User;
import com.taskhub.repository.CommentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CommentService {

    private final CommentRepository repo;
    private final TaskService taskService;
    private final ProjectService projectService;
    private final NotificationService notifications;

    public CommentService(CommentRepository repo, TaskService taskService,
                          ProjectService projectService, NotificationService notifications) {
        this.repo = repo; this.taskService = taskService;
        this.projectService = projectService; this.notifications = notifications;
    }

    public List<CommentDto> list(User u, Long taskId) {
        Task t = taskService.getOrThrow(taskId);
        projectService.requireMember(u, t.getProject());
        return repo.findByTaskIdOrderByCreatedAtAsc(taskId).stream().map(CommentDto::of).toList();
    }

    @Transactional
    public CommentDto add(User u, Long taskId, CreateCommentRequest req) {
        Task t = taskService.getOrThrow(taskId);
        projectService.requireMember(u, t.getProject());
        Comment c = repo.save(Comment.builder().task(t).author(u).body(req.body()).build());

        // notify assignee and reporter (skip the commenter themselves)
        if (t.getAssignee() != null && !t.getAssignee().getId().equals(u.getId())) {
            notifications.notify(t.getAssignee(), Notification.Type.TASK_COMMENT,
                    "New comment on " + t.getTitle(),
                    u.getName() + ": " + truncate(req.body()),
                    "/projects/" + t.getProject().getId() + "/tasks/" + t.getId());
        }
        if (!t.getReporter().getId().equals(u.getId()) &&
                (t.getAssignee() == null || !t.getReporter().getId().equals(t.getAssignee().getId()))) {
            notifications.notify(t.getReporter(), Notification.Type.TASK_COMMENT,
                    "New comment on " + t.getTitle(),
                    u.getName() + ": " + truncate(req.body()),
                    "/projects/" + t.getProject().getId() + "/tasks/" + t.getId());
        }
        return CommentDto.of(c);
    }

    @Transactional
    public void delete(User u, Long id) {
        Comment c = repo.findById(id).orElseThrow(
                () -> new ApiException(HttpStatus.NOT_FOUND, "Comment not found"));
        if (!c.getAuthor().getId().equals(u.getId()) && u.getRole() != User.Role.ADMIN) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Cannot delete others' comments");
        }
        repo.delete(c);
    }

    private static String truncate(String s) {
        if (s == null) return "";
        return s.length() > 120 ? s.substring(0, 120) + "…" : s;
    }
}
