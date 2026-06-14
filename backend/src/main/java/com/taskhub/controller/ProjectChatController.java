package com.taskhub.controller;

import com.taskhub.dto.ChatDtos.*;
import com.taskhub.security.CurrentUser;
import com.taskhub.service.ChatService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;

@RestController
@RequestMapping("/api/projects/{projectId}/chat")
public class ProjectChatController {

    private final ChatService chat;
    private final CurrentUser current;

    public ProjectChatController(ChatService chat, CurrentUser current) {
        this.chat = chat;
        this.current = current;
    }

    @GetMapping
    public ChatMessagesResponse list(
            @PathVariable Long projectId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) Instant since) {
        return chat.list(current.get(), projectId, since);
    }

    @PostMapping
    public ChatMessageDto post(@PathVariable Long projectId,
                               @Valid @RequestBody PostChatMessageRequest req) {
        return chat.post(current.get(), projectId, req);
    }

    @DeleteMapping("/{messageId}")
    public void delete(@PathVariable Long messageId) {
        chat.delete(current.get(), messageId);
    }
}
