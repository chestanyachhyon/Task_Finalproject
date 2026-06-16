package com.taskhub.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

public class OrganizationDtos {

    public record OrganizationDto(
            Long id,
            String name,
            String subscriptionPlan,
            int seatLimit,
            int seatsUsed,
            Instant subscriptionExpiresAt,
            String orgRole) {}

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
}
