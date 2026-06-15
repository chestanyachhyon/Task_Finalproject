package com.taskhub.dto;

import java.time.Instant;
import java.util.List;

public class AdminDtos {

    public record AdminOverviewDto(
            long totalUsers,
            long totalProjects,
            long totalTasks,
            long pendingInvites,
            long totalMembers) {}

    public record AdminUserDto(
            Long id,
            String name,
            String email,
            String role,
            Instant createdAt,
            int projectCount) {}

    public record AdminTeamMemberDto(Long userId, String name, String email, String role) {}

    public record AdminPendingInviteDto(
            Long id,
            String email,
            String invitedByName,
            String status,
            Instant expiresAt) {}

    public record AdminTeamDto(
            Long projectId,
            String key,
            String name,
            String description,
            Long ownerId,
            String ownerName,
            String ownerEmail,
            List<AdminTeamMemberDto> members,
            List<AdminPendingInviteDto> pendingInvites,
            long taskCount,
            Instant createdAt) {}

    public record AdminActivityDto(
            String type,
            Instant at,
            String actorName,
            String actorEmail,
            Long projectId,
            String projectKey,
            String projectName,
            String summary,
            String detail) {}
}
