package com.taskhub.dto;

import com.taskhub.model.Comment;
import jakarta.validation.constraints.NotBlank;
import java.time.Instant;

public class CommentDtos {

    public record CreateCommentRequest(@NotBlank String body) {}

    public record CommentDto(Long id, Long taskId, Long authorId,
                             String authorName, String body, Instant createdAt) {
        public static CommentDto of(Comment c) {
            return new CommentDto(c.getId(), c.getTask().getId(),
                    c.getAuthor().getId(), c.getAuthor().getName(),
                    c.getBody(), c.getCreatedAt());
        }
    }
}
