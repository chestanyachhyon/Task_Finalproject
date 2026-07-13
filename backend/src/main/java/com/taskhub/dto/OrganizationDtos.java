package com.taskhub.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public class OrganizationDtos {

    public record OrganizationDto(
            Long id,
            String name,
            String subscriptionPlan,
            int seatLimit,
            int seatsUsed,
            Instant subscriptionExpiresAt,
            String orgRole,
            String joinCode) {}

    public record OrganizationOverviewDto(
            OrganizationDto organization,
            int projectCount,
            int totalProjectMembers,
            int pendingProjectInvites,
            List<ProjectSummaryDto> projects) {}

    public record ProjectSummaryDto(
            Long id,
            String key,
            String name,
            int memberCount,
            int pendingInvites,
            List<ProjectMemberSummaryDto> members) {}

    public record ProjectMemberSummaryDto(
            Long userId,
            String email,
            String name,
            String projectRole) {}

    public record OrgMemberDto(
            Long id,
            Long userId,
            String email,
            String name,
            String role,
            Instant joinedAt) {}

    public record AddOrgMemberRequest(
            @Email @NotBlank String email,
            @Size(max = 120) String name) {}

    public record UpdateOrgMemberRoleRequest(@NotBlank String role) {}

    public record OrgWorkDto(
            Long id,
            Long assigneeId,
            String assigneeName,
            String assigneeEmail,
            String title,
            String description,
            String status,
            int progressPercent,
            LocalDate dueDate,
            String assignedByName,
            Instant createdAt,
            Instant updatedAt) {}

    public record CreateOrgWorkRequest(
            @NotBlank String title,
            String description,
            @NotNull Long assigneeUserId,
            LocalDate dueDate) {}

    public record UpdateOrgWorkRequest(
            String title,
            String description,
            String status,
            Integer progressPercent,
            LocalDate dueDate) {}

    public record OrgLeaveDto(
            Long id,
            Long memberId,
            String memberName,
            String memberEmail,
            LocalDate startDate,
            LocalDate endDate,
            String reason,
            String status,
            String reviewedByName,
            Instant createdAt) {}

    public record RequestLeaveDto(
            @NotNull LocalDate startDate,
            @NotNull LocalDate endDate,
            @NotBlank String reason) {}

    public record ReviewLeaveRequest(boolean approved) {}

    public record MemberProgressDto(
            Long userId,
            String name,
            String email,
            String role,
            long totalAssignments,
            long completedAssignments,
            long inProgressAssignments,
            int avgProgressPercent,
            long approvedLeaveDays,
            long pendingLeaveRequests) {}

    public record OrgFullReportDto(
            String organizationName,
            String plan,
            Instant generatedAt,
            int totalMembers,
            int teamLeads,
            long totalWorkItems,
            long completedWorkItems,
            long pendingLeaves,
            List<MemberProgressDto> memberProgress,
            List<OrgWorkDto> recentWork,
            List<OrgLeaveDto> leaves) {}
}
