package com.taskhub.dto;

import com.taskhub.model.ChatMessage;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

public class ChatDtos {

    public record ChatMessageDto(
            Long id,
            Long authorId,
            String authorName,
            String body,
            Instant createdAt) {

        public static ChatMessageDto of(ChatMessage m) {
            return new ChatMessageDto(
                    m.getId(),
                    m.getAuthor().getId(),
                    m.getAuthor().getName(),
                    m.getBody(),
                    m.getCreatedAt());
        }
    }

    public record PostChatMessageRequest(@NotBlank @Size(max = 4000) String body) {}

    public record ChatMessagesResponse(List<ChatMessageDto> messages) {}
}
