package com.taskhub.controller;

import com.taskhub.dto.ProjectDtos.*;
import com.taskhub.security.CurrentUser;
import com.taskhub.service.ProjectService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    private final ProjectService projects;
    private final CurrentUser current;

    public ProjectController(ProjectService projects, CurrentUser current) {
        this.projects = projects; this.current = current;
    }

    @GetMapping
    public List<ProjectDto> list() { return projects.listForUser(current.get()); }

    @PostMapping
    public ProjectDto create(@Valid @RequestBody CreateProjectRequest req) {
        return projects.create(current.get(), req);
    }

    @GetMapping("/{id}")
    public ProjectDto get(@PathVariable Long id) { return projects.get(current.get(), id); }

    @PutMapping("/{id}")
    public ProjectDto update(@PathVariable Long id, @Valid @RequestBody CreateProjectRequest req) {
        return projects.update(current.get(), id, req);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) { projects.delete(current.get(), id); }

    @PostMapping("/{id}/members")
    public InviteSentResponse addMember(@PathVariable Long id, @Valid @RequestBody AddMemberRequest req) {
        return projects.addMember(current.get(), id, req);
    }

    @GetMapping("/{id}/members")
    public ProjectMembersDto listMembers(@PathVariable Long id) {
        return projects.listMembers(current.get(), id);
    }

    @DeleteMapping("/{id}/members/{userId}")
    public void removeMember(@PathVariable Long id, @PathVariable Long userId) {
        projects.removeMember(current.get(), id, userId);
    }

    @DeleteMapping("/{id}/invites/{inviteId}")
    public void revokeInvite(@PathVariable Long id, @PathVariable Long inviteId) {
        projects.revokeInvite(current.get(), id, inviteId);
    }
}
