package com.taskhub.service;

import com.taskhub.dto.ProjectDtos.*;
import com.taskhub.exception.ApiException;
import com.taskhub.model.Project;
import com.taskhub.model.ProjectMember;
import com.taskhub.model.User;
import com.taskhub.repository.ProjectMemberRepository;
import com.taskhub.repository.ProjectRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class ProjectService {

    private final ProjectRepository projects;
    private final ProjectMemberRepository members;
    private final ProjectInviteService inviteService;
    private final OrganizationService organizationService;

    public ProjectService(ProjectRepository projects, ProjectMemberRepository members,
                          ProjectInviteService inviteService,
                          OrganizationService organizationService) {
        this.projects = projects; this.members = members;
        this.inviteService = inviteService;
        this.organizationService = organizationService;
    }

    @Transactional(readOnly = true)
    public List<ProjectDto> listForUser(User u) {
        return projects.findAllForUser(u.getId()).stream().map(ProjectDto::of).toList();
    }

    @Transactional
    public ProjectDto create(User owner, CreateProjectRequest req) {
        if (projects.findByKey(req.key()).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "Project key already exists");
        }
        var org = organizationService.ensureForOwner(owner);
        Project p = projects.save(Project.builder()
                .key(req.key().toUpperCase()).name(req.name())
                .description(req.description()).owner(owner)
                .organization(org).build());
        members.save(ProjectMember.builder()
                .project(p).user(owner).role(ProjectMember.Role.OWNER).build());
        return ProjectDto.of(p);
    }

    public Project getOrThrow(Long id) {
        return projects.findById(id).orElseThrow(
                () -> new ApiException(HttpStatus.NOT_FOUND, "Project not found"));
    }

    @Transactional(readOnly = true)
    public ProjectDto get(User u, Long id) {
        Project p = getOrThrow(id);
        requireMember(u, p);
        return ProjectDto.of(p);
    }

    @Transactional
    public ProjectDto update(User u, Long id, CreateProjectRequest req) {
        Project p = getOrThrow(id);
        requireOwner(u, p);
        p.setName(req.name());
        p.setDescription(req.description());
        return ProjectDto.of(projects.save(p));
    }

    @Transactional
    public void delete(User u, Long id) {
        Project p = getOrThrow(id);
        requireOwner(u, p);
        projects.delete(p);
    }

    @Transactional
    public InviteSentResponse addMember(User actor, Long projectId, AddMemberRequest req) {
        Project p = getOrThrow(projectId);
        requireOwner(actor, p);
        return inviteService.inviteByEmail(p, actor, req.email());
    }

    @Transactional
    public void removeMember(User actor, Long projectId, Long userId) {
        Project p = getOrThrow(projectId);
        requireOwner(actor, p);
        if (p.getOwner().getId().equals(userId)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot remove the project owner");
        }
        if (actor.getId().equals(userId)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Owner cannot remove themselves here");
        }
        ProjectMember member = members.findByProjectIdAndUserId(projectId, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Member not found"));
        members.delete(member);
    }

    @Transactional
    public void revokeInvite(User actor, Long projectId, Long inviteId) {
        Project p = getOrThrow(projectId);
        requireOwner(actor, p);
        inviteService.revokeInvite(actor, projectId, inviteId);
    }

    @Transactional(readOnly = true)
    public ProjectMembersDto listMembers(User u, Long projectId) {
        Project p = getOrThrow(projectId);
        requireMember(u, p);

        List<MemberDto> memberDtos = new ArrayList<>();
        memberDtos.add(new MemberDto(
                p.getOwner().getId(),
                p.getOwner().getName(),
                p.getOwner().getEmail(),
                ProjectMember.Role.OWNER.name()));

        for (ProjectMember m : members.findByProjectId(projectId)) {
            if (p.getOwner().getId().equals(m.getUser().getId())) continue;
            memberDtos.add(new MemberDto(
                    m.getUser().getId(),
                    m.getUser().getName(),
                    m.getUser().getEmail(),
                    m.getRole().name()));
        }

        List<PendingInviteDto> pending = List.of();
        if (p.getOwner().getId().equals(u.getId())) {
            pending = inviteService.listPendingForProject(projectId).stream()
                    .map(PendingInviteDto::of)
                    .toList();
        }

        return new ProjectMembersDto(memberDtos, pending, p.getOwner().getId().equals(u.getId()));
    }

    public void requireMember(User u, Project p) {
        if (p.getOwner().getId().equals(u.getId())) return;
        if (members.existsByProjectIdAndUserId(p.getId(), u.getId())) return;
        throw new ApiException(HttpStatus.FORBIDDEN, "Not a member of this project");
    }

    public void requireOwner(User u, Project p) {
        if (!p.getOwner().getId().equals(u.getId()) && u.getRole() != User.Role.ADMIN) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only the owner can do that");
        }
    }
}
