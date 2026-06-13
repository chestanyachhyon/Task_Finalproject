package com.taskhub.controller;

import com.taskhub.dto.CommentDtos.*;
import com.taskhub.security.CurrentUser;
import com.taskhub.service.CommentService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class CommentController {

    private final CommentService comments;
    private final CurrentUser current;

    public CommentController(CommentService comments, CurrentUser current) {
        this.comments = comments; this.current = current;
    }

    @GetMapping("/tasks/{taskId}/comments")
    public List<CommentDto> list(@PathVariable Long taskId) {
        return comments.list(current.get(), taskId);
    }

    @PostMapping("/tasks/{taskId}/comments")
    public CommentDto add(@PathVariable Long taskId, @Valid @RequestBody CreateCommentRequest req) {
        return comments.add(current.get(), taskId, req);
    }

    @DeleteMapping("/comments/{id}")
    public void delete(@PathVariable Long id) { comments.delete(current.get(), id); }
}
