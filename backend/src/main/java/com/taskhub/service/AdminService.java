package com.taskhub.service;

import com.taskhub.dto.AdminDtos.*;
import com.taskhub.exception.ApiException;
import com.taskhub.model.*;
import com.taskhub.repository.*;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.YearMonth;
import java.time.ZoneId;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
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
    private final OrganizationRepository organizations;
    private final OrganizationMemberRepository orgMembers;
    private final PaymentRepository payments;

    public AdminService(UserRepository users, ProjectRepository projects,
                        ProjectMemberRepository members, ProjectInviteRepository invites,
                        TaskRepository tasks, ChatMessageRepository chat,
                        CommentRepository comments,
                        OrganizationRepository organizations,
                        OrganizationMemberRepository orgMembers,
                        PaymentRepository payments) {
        this.users = users;
        this.projects = projects;
        this.members = members;
        this.invites = invites;
        this.tasks = tasks;
        this.chat = chat;
        this.comments = comments;
        this.organizations = organizations;
        this.orgMembers = orgMembers;
        this.payments = payments;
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

    @Transactional(readOnly = true)
    public AdminOrgAnalyticsDto organizationAnalytics(User admin) {
        requireAdmin(admin);
        List<Organization> all = organizations.findAllWithOwner();
        Instant now = Instant.now();

        long active = all.stream().filter(o -> isActiveOrg(o, now)).count();
        long trial = all.stream().filter(o -> isTrialOrg(o, now)).count();
        BigDecimal revenue = sumCompletedPayments();

        return new AdminOrgAnalyticsDto(all.size(), active, trial, revenue);
    }

    @Transactional(readOnly = true)
    public List<AdminOrganizationDetailDto> organizationDetails(User admin) {
        requireAdmin(admin);
        Instant now = Instant.now();
        Map<Long, BigDecimal> revenueByOwner = payments.findByStatusOrderByCompletedAtDesc(Payment.Status.COMPLETE)
                .stream()
                .filter(p -> p.getUser() != null)
                .collect(Collectors.groupingBy(
                        p -> p.getUser().getId(),
                        Collectors.mapping(Payment::getTotalAmount,
                                Collectors.reducing(BigDecimal.ZERO, BigDecimal::add))));

        return organizations.findAllWithOwner().stream()
                .map(org -> {
                    User owner = org.getOwner();
                    List<Project> ownerProjects = projects.findByOwnerIdOrderByCreatedAtDesc(owner.getId());
                    long taskCount = ownerProjects.stream()
                            .mapToLong(p -> tasks.countByProjectId(p.getId()))
                            .sum();
                    long memberCount = orgMembers.countByOrganizationId(org.getId());
                    String status = isActiveOrg(org, now) ? "ACTIVE"
                            : isTrialOrg(org, now) ? "TRIAL" : "EXPIRED";

                    return new AdminOrganizationDetailDto(
                            org.getId(),
                            org.getName(),
                            org.getSubscriptionPlan(),
                            owner.getEmail(),
                            ownerProjects.size(),
                            taskCount,
                            memberCount,
                            owner.getLastLoginAt(),
                            revenueByOwner.getOrDefault(owner.getId(), BigDecimal.ZERO),
                            status);
                })
                .sorted(Comparator.comparing(AdminOrganizationDetailDto::name))
                .toList();
    }

    @Transactional(readOnly = true)
    public AdminRevenueDashboardDto revenueDashboard(User admin) {
        requireAdmin(admin);
        ZoneId zone = ZoneId.systemDefault();
        YearMonth currentMonth = YearMonth.now(zone);
        int currentYear = currentMonth.getYear();

        List<Payment> completed = payments.findByStatusOrderByCompletedAtDesc(Payment.Status.COMPLETE);
        List<Organization> allOrgs = organizations.findAllWithOwner();
        Instant now = Instant.now();

        BigDecimal monthlyRevenue = sumPaymentsInMonth(completed, currentMonth, zone);
        BigDecimal yearlyRevenue = completed.stream()
                .filter(p -> paymentInYear(p, currentYear, zone))
                .map(Payment::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long activeSubscriptions = allOrgs.stream().filter(o -> isActiveOrg(o, now)).count();

        List<AdminRevenuePointDto> monthlyTrend = new ArrayList<>();
        List<AdminRevenuePointDto> subscriptionGrowth = new ArrayList<>();
        YearMonth start = currentMonth.minusMonths(11);

        for (int i = 0; i < 12; i++) {
            YearMonth ym = start.plusMonths(i);
            String label = ym.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH) + " " + ym.getYear();
            BigDecimal monthRev = sumPaymentsInMonth(completed, ym, zone);
            long newSubs = allOrgs.stream()
                    .filter(o -> !"FREE".equals(o.getSubscriptionPlan()))
                    .filter(o -> {
                        YearMonth created = YearMonth.from(o.getCreatedAt().atZone(zone));
                        return created.equals(ym);
                    })
                    .count();
            monthlyTrend.add(new AdminRevenuePointDto(ym.getYear(), ym.getMonthValue(), label, monthRev, newSubs));
            subscriptionGrowth.add(new AdminRevenuePointDto(ym.getYear(), ym.getMonthValue(), label,
                    monthRev, newSubs));
        }

        long growthPercent = computeGrowthPercent(subscriptionGrowth);

        return new AdminRevenueDashboardDto(
                monthlyRevenue,
                yearlyRevenue,
                activeSubscriptions,
                growthPercent,
                monthlyTrend,
                subscriptionGrowth);
    }

    private BigDecimal sumCompletedPayments() {
        return payments.findByStatusOrderByCompletedAtDesc(Payment.Status.COMPLETE).stream()
                .map(Payment::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private boolean isActiveOrg(Organization org, Instant now) {
        if ("FREE".equals(org.getSubscriptionPlan())) return false;
        return org.getSubscriptionExpiresAt() == null || org.getSubscriptionExpiresAt().isAfter(now);
    }

    private boolean isTrialOrg(Organization org, Instant now) {
        return "FREE".equals(org.getSubscriptionPlan());
    }

    private BigDecimal sumPaymentsInMonth(List<Payment> completed, YearMonth ym, ZoneId zone) {
        return completed.stream()
                .filter(p -> paymentInMonth(p, ym, zone))
                .map(Payment::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private boolean paymentInMonth(Payment p, YearMonth ym, ZoneId zone) {
        Instant at = p.getCompletedAt() != null ? p.getCompletedAt() : p.getCreatedAt();
        if (at == null) return false;
        return YearMonth.from(at.atZone(zone)).equals(ym);
    }

    private boolean paymentInYear(Payment p, int year, ZoneId zone) {
        Instant at = p.getCompletedAt() != null ? p.getCompletedAt() : p.getCreatedAt();
        if (at == null) return false;
        return at.atZone(zone).getYear() == year;
    }

    private long computeGrowthPercent(List<AdminRevenuePointDto> growth) {
        if (growth.size() < 2) return 0;
        long first = growth.get(0).newSubscriptions();
        long last = growth.get(growth.size() - 1).newSubscriptions();
        if (first == 0) return last > 0 ? 100 : 0;
        return Math.round(((last - first) * 100.0) / first);
    }

    private void requireAdmin(User u) {
        if (u.getRole() != User.Role.ADMIN) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Admin access required");
        }
    }
}
