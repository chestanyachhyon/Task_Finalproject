package com.taskhub.service;

import com.taskhub.model.Project;
import com.taskhub.model.ProjectInvite;
import com.taskhub.model.ProjectMember;
import com.taskhub.model.User;
import com.taskhub.repository.ProjectInviteRepository;
import com.taskhub.repository.ProjectMemberRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProjectInviteService {

    private final ProjectInviteRepository invites;
    private final ProjectMemberRepository members;
    private final EmailService email;

    public ProjectInviteService(ProjectInviteRepository invites,
                                ProjectMemberRepository members,
                                EmailService email) {
        this.invites = invites;
        this.members = members;
        this.email = email;
    }

    @Transactional
    public void inviteByEmail(Project project, User inviter, String rawEmail) {
        String emailAddr = rawEmail.trim().toLowerCase();
        if (members.findByProjectId(project.getId()).stream()
                .anyMatch(m -> m.getUser().getEmail().equalsIgnoreCase(emailAddr))) {
            return;
        }
        if (invites.existsByProjectIdAndEmailIgnoreCase(project.getId(), emailAddr)) {
            return;
        }
        invites.save(ProjectInvite.builder()
                .project(project)
                .email(emailAddr)
                .invitedBy(inviter)
                .build());
        email.sendProjectInvite(emailAddr, project.getName(), inviter.getName());
    }

    @Transactional
    public void acceptPendingInvites(User user) {
        List<ProjectInvite> pending = invites.findByEmailIgnoreCase(user.getEmail());
        for (ProjectInvite inv : pending) {
            if (members.existsByProjectIdAndUserId(inv.getProject().getId(), user.getId())) {
                invites.delete(inv);
                continue;
            }
            members.save(ProjectMember.builder()
                    .project(inv.getProject())
                    .user(user)
                    .role(ProjectMember.Role.MEMBER)
                    .build());
            invites.delete(inv);
        }
    }

    public List<ProjectInvite> listPendingForProject(Long projectId) {
        return invites.findByProjectIdOrderByCreatedAtDesc(projectId);
    }
}
