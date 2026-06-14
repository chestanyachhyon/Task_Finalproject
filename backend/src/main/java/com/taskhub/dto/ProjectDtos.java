package com.taskhub.dto;

import com.taskhub.model.Project;
import com.taskhub.model.ProjectInvite;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

public class ProjectDtos {

    public record CreateProjectRequest(
            @NotBlank @Size(max = 16) String key,
            @NotBlank String name,
            String description) {}

    public record ProjectDto(Long id, String key, String name, String description,
                             Long ownerId, String ownerName, Instant createdAt) {
        public static ProjectDto of(Project p) {
            return new ProjectDto(p.getId(), p.getKey(), p.getName(), p.getDescription(),
                    p.getOwner().getId(), p.getOwner().getName(), p.getCreatedAt());
        }
    }

    public record AddMemberRequest(@NotBlank @Email String email) {}

    public record MemberDto(Long userId, String name, String email, String role) {}

    public record PendingInviteDto(String email, String invitedByName, Instant invitedAt) {
        public static PendingInviteDto of(ProjectInvite inv) {
            return new PendingInviteDto(
                    inv.getEmail(),
                    inv.getInvitedBy().getName(),
                    inv.getCreatedAt());
        }
    }

    public record ProjectMembersDto(List<MemberDto> members, List<PendingInviteDto> pendingInvites) {}
}
