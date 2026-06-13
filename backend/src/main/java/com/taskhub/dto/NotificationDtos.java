package com.taskhub.dto;

import com.taskhub.model.Notification;
import java.time.Instant;

public class NotificationDtos {

    public record NotificationDto(Long id, String type, String title, String body,
                                  String link, boolean read, Instant createdAt) {
        public static NotificationDto of(Notification n) {
            return new NotificationDto(n.getId(), n.getType().name(),
                    n.getTitle(), n.getBody(), n.getLink(), n.isRead(), n.getCreatedAt());
        }
    }
}
