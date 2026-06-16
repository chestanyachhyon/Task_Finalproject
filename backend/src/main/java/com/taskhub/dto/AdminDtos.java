package com.taskhub.dto;

import java.math.BigDecimal;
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

    public record AdminOrgAnalyticsDto(
            long totalOrganizations,
            long activeOrganizations,
            long trialOrganizations,
            BigDecimal totalRevenue) {}

    public record AdminOrganizationDetailDto(
            Long id,
            String name,
            String plan,
            String ownerEmail,
            long projectCount,
            long taskCount,
            long memberCount,
            Instant lastLoginAt,
            BigDecimal revenue,
            String status) {}

    public record AdminRevenuePointDto(
            int year,
            int month,
            String label,
            BigDecimal revenue,
            long newSubscriptions) {}

    public record AdminRevenueDashboardDto(
            BigDecimal monthlyRevenue,
            BigDecimal yearlyRevenue,
            long activeSubscriptions,
            long subscriptionGrowthPercent,
            List<AdminRevenuePointDto> monthlyTrend,
            List<AdminRevenuePointDto> subscriptionGrowth) {}
}
