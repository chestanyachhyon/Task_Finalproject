package com.taskhub.service;

import com.taskhub.dto.AdminDtos.*;
import com.taskhub.exception.ApiException;
import com.taskhub.model.*;
import com.taskhub.repository.*;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AdminService {

    private final UserRepository users;
    private final ProjectRepository projects;
    private final ProjectMemberRepository members;
    private final ProjectInviteRepository invites;
    private final TaskRepository tasks;
    private final ChatMessageRepository chat;
    private final CommentRepository comments;

    public AdminService(UserRepository users, ProjectRepository projects,
                        ProjectMemberRepository members, ProjectInviteRepository invites,
                        TaskRepository tasks, ChatMessageRepository chat,
                        CommentRepository comments) {
        this.users = users;
        this.projects = projects;
        this.members = members;
        this.invites = invites;
        this.tasks = tasks;
        this.chat = chat;
        this.comments = comments;
    }

    @Transactional(readOnly = true)
    public AdminOverviewDto overview(User admin) {
        requireAdmin(admin);
        long pending = invites.findAll().stream()
                .filter(i -> i.getStatus() == ProjectInvite.Status.PENDING
                        && i.getExpiresAt().isAfter(Instant.now()))
                .count();

        return new AdminOverviewDto(
                users.count(),
                projects.count(),
                tasks.count(),
                pending,
                members.count());
    }

    @Transactional(readOnly = true)
    public List<AdminUserDto> listUsers(User admin) {
        requireAdmin(admin);
        Map<Long, Long> projectCounts = members.findAllWithUserAndProject().stream()
                .collect(Collectors.groupingBy(m -> m.getUser().getId(), Collectors.counting()));

        return users.findAll().stream()
                .sorted(Comparator.comparing(User::getCreatedAt).reversed())
                .map(u -> new AdminUserDto(
                        u.getId(),
                        u.getName(),
                        u.getEmail(),
                        u.getRole().name(),
                        u.getCreatedAt(),
                        projectCounts.getOrDefault(u.getId(), 0L).intValue()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AdminTeamDto> listTeams(User admin) {
        requireAdmin(admin);
        return projects.findAllWithOwner().stream()
                .sorted(Comparator.comparing(Project::getCreatedAt).reversed())
                .map(p -> {
                    List<AdminTeamMemberDto> memberDtos = members.findByProjectIdWithUser(p.getId()).stream()
                            .map(m -> new AdminTeamMemberDto(
                                    m.getUser().getId(),
                                    m.getUser().getName(),
                                    m.getUser().getEmail(),
                                    m.getRole().name()))
                            .toList();

                    List<AdminPendingInviteDto> inviteDtos = invites.findByProjectIdWithInvitedBy(p.getId()).stream()
                            .map(i -> new AdminPendingInviteDto(
                                    i.getId(),
                                    i.getEmail(),
                                    i.getInvitedBy().getName(),
                                    i.getStatus().name(),
                                    i.getExpiresAt()))
                            .toList();

                    return new AdminTeamDto(
                            p.getId(),
                            p.getKey(),
                            p.getName(),
                            p.getDescription(),
                            p.getOwner().getId(),
                            p.getOwner().getName(),
                            p.getOwner().getEmail(),
                            memberDtos,
                            inviteDtos,
                            tasks.countByProjectId(p.getId()),
                            p.getCreatedAt());
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AdminActivityDto> listActivities(User admin, int limit) {
        requireAdmin(admin);
        int fetchEach = Math.min(Math.max(limit, 20), 100);
        var page = PageRequest.of(0, fetchEach);

        List<AdminActivityDto> all = new ArrayList<>();

        for (Task t : tasks.findRecentForAdmin(page)) {
            String assignee = t.getAssignee() != null ? t.getAssignee().getName() : "unassigned";
            all.add(new AdminActivityDto(
                    "TASK",
                    t.getUpdatedAt() != null ? t.getUpdatedAt() : t.getCreatedAt(),
                    t.getReporter().getName(),
                    t.getReporter().getEmail(),
                    t.getProject().getId(),
                    t.getProject().getKey(),
                    t.getProject().getName(),
                    "Task \"" + t.getTitle() + "\" — " + t.getStatus().name(),
                    "Priority: " + t.getPriority().name() + ", assignee: " + assignee));
        }

        for (ChatMessage m : chat.findRecentForAdmin(page)) {
            String preview = m.getBody().length() > 120 ? m.getBody().substring(0, 117) + "..." : m.getBody();
            all.add(new AdminActivityDto(
                    "CHAT",
                    m.getCreatedAt(),
                    m.getAuthor().getName(),
                    m.getAuthor().getEmail(),
                    m.getProject().getId(),
                    m.getProject().getKey(),
                    m.getProject().getName(),
                    m.getAuthor().getName() + " posted in chat",
                    preview));
        }

        for (Comment c : comments.findRecentForAdmin(page)) {
            String preview = c.getBody().length() > 120 ? c.getBody().substring(0, 117) + "..." : c.getBody();
            all.add(new AdminActivityDto(
                    "COMMENT",
                    c.getCreatedAt(),
                    c.getAuthor().getName(),
                    c.getAuthor().getEmail(),
                    c.getTask().getProject().getId(),
                    c.getTask().getProject().getKey(),
                    c.getTask().getProject().getName(),
                    c.getAuthor().getName() + " commented on \"" + c.getTask().getTitle() + "\"",
                    preview));
        }

        for (ProjectInvite i : invites.findRecentForAdmin(page)) {
            all.add(new AdminActivityDto(
                    "INVITE",
                    i.getCreatedAt(),
                    i.getInvitedBy().getName(),
                    i.getInvitedBy().getEmail(),
                    i.getProject().getId(),
                    i.getProject().getKey(),
                    i.getProject().getName(),
                    "Invite to " + i.getEmail() + " — " + i.getStatus().name(),
                    "Expires: " + i.getExpiresAt()));
        }

        return all.stream()
                .sorted(Comparator.comparing(AdminActivityDto::at).reversed())
                .limit(Math.min(limit, 200))
                .toList();
    }

    private void requireAdmin(User u) {
        if (u.getRole() != User.Role.ADMIN) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Admin access required");
        }
    }
}
