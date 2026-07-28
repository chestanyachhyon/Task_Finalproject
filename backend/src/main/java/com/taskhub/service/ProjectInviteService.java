package com.taskhub.service;

import com.taskhub.dto.InviteDtos.AcceptInviteResponse;
import com.taskhub.dto.InviteDtos.MyInviteDto;
import com.taskhub.dto.ProjectDtos.InviteSentResponse;
import com.taskhub.exception.ApiException;
import com.taskhub.model.Notification;
import com.taskhub.model.Project;
import com.taskhub.model.ProjectInvite;
import com.taskhub.model.ProjectMember;
import com.taskhub.model.User;
import com.taskhub.repository.ProjectInviteRepository;
import com.taskhub.repository.ProjectMemberRepository;
import com.taskhub.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

@Service
public class ProjectInviteService implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(ProjectInviteService.class);
    private static final int INVITE_DAYS = 7;

    private final ProjectInviteRepository invites;
    private final ProjectMemberRepository members;
    private final UserRepository users;
    private final EmailService email;
    private final NotificationService notifications;
    private final OrganizationService organizationService;

    public ProjectInviteService(ProjectInviteRepository invites,
                                ProjectMemberRepository members,
                                UserRepository users,
                                EmailService email,
                                NotificationService notifications,
                                OrganizationService organizationService) {
        this.invites = invites;
        this.members = members;
        this.users = users;
        this.email = email;
        this.notifications = notifications;
        this.organizationService = organizationService;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        for (ProjectInvite inv : invites.findAll()) {
            boolean dirty = false;
            if (inv.getToken() == null || inv.getToken().isBlank()) {
                inv.setToken(UUID.randomUUID().toString());
                dirty = true;
            }
            if (inv.getStatus() == null) {
                inv.setStatus(ProjectInvite.Status.PENDING);
                dirty = true;
            }
            if (inv.getExpiresAt() == null) {
                Instant base = inv.getCreatedAt() != null ? inv.getCreatedAt() : Instant.now();
                inv.setExpiresAt(base.plus(INVITE_DAYS, ChronoUnit.DAYS));
                dirty = true;
            }
            if (dirty) invites.save(inv);
        }
    }

    @Transactional
    public InviteSentResponse inviteByEmail(Project project, User inviter, String rawEmail) {
        String emailAddr = rawEmail.trim().toLowerCase();

        organizationService.checkCanAddMember(project.getOwner(), emailAddr);

        if (members.findByProjectId(project.getId()).stream()
                .anyMatch(m -> m.getUser().getEmail().equalsIgnoreCase(emailAddr))) {
            throw new ApiException(HttpStatus.CONFLICT, "User is already a project member");
        }

        var existingUser = users.findByEmailIgnoreCase(emailAddr);
        if (existingUser.isPresent()
                && members.existsByProjectIdAndUserId(project.getId(), existingUser.get().getId())) {
            throw new ApiException(HttpStatus.CONFLICT, "User is already a project member");
        }

        ProjectInvite inv = invites.findByProjectIdAndEmailIgnoreCase(project.getId(), emailAddr)
                .orElse(null);

        Instant now = Instant.now();

        if (inv != null) {
            if (inv.getStatus() == ProjectInvite.Status.PENDING && inv.isPendingAndActive()) {
                throw new ApiException(HttpStatus.CONFLICT,
                        "An invite is already pending for this email (expires in "
                                + ChronoUnit.DAYS.between(now, inv.getExpiresAt()) + " days)");
            }
            // Re-use row (expired, declined, revoked, or accepted) — unique (project_id, email)
            inv.setStatus(ProjectInvite.Status.PENDING);
            inv.setToken(UUID.randomUUID().toString());
            inv.setExpiresAt(now.plus(INVITE_DAYS, ChronoUnit.DAYS));
            inv.setInvitedBy(inviter);
            inv.setAcceptedAt(null);
            inv = invites.save(inv);
        } else {
            inv = invites.save(ProjectInvite.builder()
                    .project(project)
                    .email(emailAddr)
                    .invitedBy(inviter)
                    .status(ProjectInvite.Status.PENDING)
                    .token(UUID.randomUUID().toString())
                    .expiresAt(now.plus(INVITE_DAYS, ChronoUnit.DAYS))
                    .build());
        }

        String acceptUrl = email.buildInviteAcceptUrl(inv.getToken());
        String declineUrl = email.buildInviteDeclineUrl(inv.getToken());
        var sendResult = email.sendProjectInvite(emailAddr, project.getName(), inviter.getName(), acceptUrl, declineUrl);

        existingUser.ifPresent(u -> notifications.notify(u, Notification.Type.PROJECT_INVITE,
                "Project invite: " + project.getName(),
                inviter.getName() + " invited you to join \"" + project.getName()
                        + "\". Accept or decline within 7 days.",
                "/invites"));

        log.info("Invite for {} — emailSent={} ACCEPT: {} DECLINE: {}",
                emailAddr, sendResult.sent(), acceptUrl, declineUrl);

        String message = sendResult.sent()
                ? "Invite email sent with Accept and Decline links."
                : "Invite saved but email was not sent. " + sendResult.failureReason();

        return new InviteSentResponse(emailAddr, sendResult.sent(), message);
    }

    @Transactional
    public List<MyInviteDto> listMyPendingInvites(User user) {
        expireStaleInvites();
        return invites.findActivePendingForEmail(
                user.getEmail(), ProjectInvite.Status.PENDING, Instant.now())
                .stream().map(MyInviteDto::of).toList();
    }

    @Transactional
    public AcceptInviteResponse acceptById(User user, Long inviteId) {
        ProjectInvite inv = invites.findById(inviteId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Invite not found"));
        return accept(user, inv);
    }

    @Transactional
    public AcceptInviteResponse acceptByToken(User user, String token) {
        ProjectInvite inv = invites.findByToken(token)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Invite not found or invalid link"));
        return accept(user, inv);
    }

    private AcceptInviteResponse accept(User user, ProjectInvite inv) {
        expireIfNeeded(inv);

        if (!inv.getEmail().equalsIgnoreCase(user.getEmail())) {
            throw new ApiException(HttpStatus.FORBIDDEN,
                    "This invite was sent to " + inv.getEmail() + ". Sign in with that account to accept.");
        }
        if (inv.getStatus() != ProjectInvite.Status.PENDING) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Invite is " + inv.getStatus().name().toLowerCase());
        }
        if (!inv.getExpiresAt().isAfter(Instant.now())) {
            inv.setStatus(ProjectInvite.Status.EXPIRED);
            invites.save(inv);
            throw new ApiException(HttpStatus.GONE, "Invite expired after 7 days");
        }

        Project project = inv.getProject();
        if (!members.existsByProjectIdAndUserId(project.getId(), user.getId())) {
            organizationService.enrollOnProjectAccept(project.getOwner(), user);
            members.save(ProjectMember.builder()
                    .project(project)
                    .user(user)
                    .role(ProjectMember.Role.MEMBER)
                    .build());
        }

        // Personal accounts must become organization accounts to access projects/invites UI
        if (user.getAccountType() != User.AccountType.ORGANIZATION) {
            user.setAccountType(User.AccountType.ORGANIZATION);
            users.save(user);
        }

        inv.setStatus(ProjectInvite.Status.ACCEPTED);
        inv.setAcceptedAt(Instant.now());
        invites.save(inv);

        return new AcceptInviteResponse(project.getId(), project.getName(),
                "You joined " + project.getName());
    }

    @Transactional
    public void declineById(User user, Long inviteId) {
        ProjectInvite inv = invites.findById(inviteId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Invite not found"));
        decline(user.getEmail(), inv);
    }

    @Transactional
    public void declineByToken(String token) {
        ProjectInvite inv = invites.findByToken(token)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Invite not found or invalid link"));
        decline(inv.getEmail(), inv);
    }

    @Transactional
    public void declineByToken(User user, String token) {
        ProjectInvite inv = invites.findByToken(token)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Invite not found or invalid link"));
        if (!inv.getEmail().equalsIgnoreCase(user.getEmail())) {
            throw new ApiException(HttpStatus.FORBIDDEN,
                    "This invite was sent to " + inv.getEmail());
        }
        decline(user.getEmail(), inv);
    }

    private void decline(String expectedEmail, ProjectInvite inv) {
        expireIfNeeded(inv);
        if (!inv.getEmail().equalsIgnoreCase(expectedEmail)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Email does not match this invite");
        }
        if (inv.getStatus() != ProjectInvite.Status.PENDING) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Invite is already " + inv.getStatus().name().toLowerCase());
        }
        inv.setStatus(ProjectInvite.Status.DECLINED);
        invites.save(inv);
    }

    @Transactional
    public List<ProjectInvite> listPendingForProject(Long projectId) {
        expireStaleInvites();
        return invites.findByProjectIdAndStatus(projectId, ProjectInvite.Status.PENDING).stream()
                .filter(ProjectInvite::isPendingAndActive)
                .toList();
    }

    @Transactional
    public void revokeInvite(User owner, Long projectId, Long inviteId) {
        ProjectInvite inv = invites.findById(inviteId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Invite not found"));
        if (!inv.getProject().getId().equals(projectId)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invite does not belong to this project");
        }
        if (inv.getStatus() != ProjectInvite.Status.PENDING) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only pending invites can be revoked");
        }
        inv.setStatus(ProjectInvite.Status.REVOKED);
        invites.save(inv);
    }

    @Scheduled(fixedRate = 3600_000)
    @Transactional
    public void expireStaleInvites() {
        Instant now = Instant.now();
        for (ProjectInvite inv : invites.findExpiredPending(ProjectInvite.Status.PENDING, now)) {
            inv.setStatus(ProjectInvite.Status.EXPIRED);
            invites.save(inv);
        }
    }

    private void expireIfNeeded(ProjectInvite inv) {
        if (inv.getStatus() == ProjectInvite.Status.PENDING
                && !inv.getExpiresAt().isAfter(Instant.now())) {
            inv.setStatus(ProjectInvite.Status.EXPIRED);
            invites.save(inv);
        }
    }
}
