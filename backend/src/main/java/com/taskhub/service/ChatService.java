package com.taskhub.service;

import com.taskhub.dto.ChatDtos.*;
import com.taskhub.exception.ApiException;
import com.taskhub.model.ChatMessage;
import com.taskhub.model.Notification;
import com.taskhub.model.Project;
import com.taskhub.model.ProjectMember;
import com.taskhub.model.User;
import com.taskhub.repository.ChatMessageRepository;
import com.taskhub.repository.ProjectMemberRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class ChatService {

    private static final Logger log = LoggerFactory.getLogger(ChatService.class);

    private final ChatMessageRepository messages;
    private final ProjectService projects;
    private final ProjectMemberRepository members;
    private final NotificationService notifications;

    public ChatService(ChatMessageRepository messages, ProjectService projects,
                       ProjectMemberRepository members, NotificationService notifications) {
        this.messages = messages;
        this.projects = projects;
        this.members = members;
        this.notifications = notifications;
    }

    @Transactional(readOnly = true)
    public ChatMessagesResponse list(User u, Long projectId, Instant since) {
        Project p = projects.getOrThrow(projectId);
        projects.requireMember(u, p);
        List<ChatMessage> list = since == null
                ? messages.findByProjectIdWithAuthor(projectId)
                : messages.findByProjectIdAndCreatedAtAfterWithAuthor(projectId, since);
        return new ChatMessagesResponse(list.stream().map(ChatMessageDto::of).toList());
    }

    @Transactional
    public ChatMessageDto post(User u, Long projectId, PostChatMessageRequest req) {
        Project p = projects.getOrThrow(projectId);
        projects.requireMember(u, p);
        ChatMessage msg = messages.save(ChatMessage.builder()
                .project(p).author(u).body(req.body().trim())
                .build());

        String preview = req.body().length() > 80 ? req.body().substring(0, 80) + "…" : req.body();
        for (ProjectMember m : members.findByProjectId(projectId)) {
            try {
                User member = m.getUser();
                if (member.getId().equals(u.getId())) continue;
                notifications.notify(member, Notification.Type.PROJECT_CHAT,
                        "New message in " + p.getName(),
                        u.getName() + ": " + preview,
                        "/projects/" + p.getId());
            } catch (Exception e) {
                log.warn("Could not notify member about chat message: {}", e.getMessage());
            }
        }

        return new ChatMessageDto(msg.getId(), u.getId(), u.getName(), msg.getBody(), msg.getCreatedAt());
    }

    @Transactional
    public void delete(User u, Long messageId) {
        ChatMessage m = messages.findById(messageId).orElseThrow(
                () -> new ApiException(HttpStatus.NOT_FOUND, "Message not found"));
        if (!m.getAuthor().getId().equals(u.getId()) && u.getRole() != User.Role.ADMIN) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Cannot delete others' messages");
        }
        messages.delete(m);
    }
}
