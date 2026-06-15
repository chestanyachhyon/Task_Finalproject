package com.taskhub.dto;

import com.taskhub.model.ProjectInvite;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

public class InviteDtos {

    public record MyInviteDto(
            Long id,
            Long projectId,
            String projectName,
            String invitedByName,
            Instant invitedAt,
            Instant expiresAt,
            String status,
            long daysLeft) {
        public static MyInviteDto of(ProjectInvite inv) {
            long days = Math.max(0,
                    ChronoUnit.DAYS.between(Instant.now(), inv.getExpiresAt()));
            return new MyInviteDto(
                    inv.getId(),
                    inv.getProject().getId(),
                    inv.getProject().getName(),
                    inv.getInvitedBy().getName(),
                    inv.getCreatedAt(),
                    inv.getExpiresAt(),
                    inv.getStatus().name(),
                    days);
        }
    }

    public record AcceptInviteResponse(Long projectId, String projectName, String message) {}
}
