package com.taskhub.service;

import com.taskhub.dto.OrganizationDtos.*;
import com.taskhub.exception.ApiException;
import com.taskhub.model.*;
import com.taskhub.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class OrganizationPortalService {

    private record PortalContext(Organization org, OrganizationMember.Role role) {}

    private final OrganizationRepository organizations;
    private final OrganizationMemberRepository orgMembers;
    private final OrgWorkAssignmentRepository workRepo;
    private final OrgMemberLeaveRepository leaveRepo;

    public OrganizationPortalService(OrganizationRepository organizations,
                                     OrganizationMemberRepository orgMembers,
                                     OrgWorkAssignmentRepository workRepo,
                                     OrgMemberLeaveRepository leaveRepo) {
        this.organizations = organizations;
        this.orgMembers = orgMembers;
        this.workRepo = workRepo;
        this.leaveRepo = leaveRepo;
    }

    @Transactional
    public OrgMemberDto assignTeamLead(User actor, Long memberId) {
        PortalContext ctx = requireOwner(actor);
        OrganizationMember om = loadOrgMember(ctx.org(), memberId);
        if (om.getRole() == OrganizationMember.Role.OWNER) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot change owner role");
        }
        om.setRole(OrganizationMember.Role.TEAM_LEAD);
        return toMemberDto(orgMembers.save(om));
    }

    @Transactional
    public OrgMemberDto updateMemberRole(User actor, Long memberId, UpdateOrgMemberRoleRequest req) {
        PortalContext ctx = requireOwnerOrTeamLead(actor);
        OrganizationMember om = loadOrgMember(ctx.org(), memberId);
        if (om.getRole() == OrganizationMember.Role.OWNER) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot change owner role");
        }
        OrganizationMember.Role newRole = parseRole(req.role());
        if (ctx.role() == OrganizationMember.Role.TEAM_LEAD) {
            if (newRole != OrganizationMember.Role.MEMBER) {
                throw new ApiException(HttpStatus.FORBIDDEN, "Team leads can only assign MEMBER role");
            }
        } else if (newRole == OrganizationMember.Role.OWNER) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot assign OWNER role");
        }
        om.setRole(newRole);
        return toMemberDto(orgMembers.save(om));
    }

    @Transactional(readOnly = true)
    public List<OrgWorkDto> listWork(User actor) {
        PortalContext ctx = requirePortal(actor);
        if (isLeadOrOwner(ctx)) {
            return workRepo.findByOrganizationIdWithUsers(ctx.org().getId()).stream()
                    .map(this::toWorkDto).toList();
        }
        return workRepo.findByOrganizationIdAndAssigneeId(ctx.org().getId(), actor.getId()).stream()
                .map(this::toWorkDto).toList();
    }

    @Transactional
    public OrgWorkDto createWork(User actor, CreateOrgWorkRequest req) {
        PortalContext ctx = requireOwnerOrTeamLead(actor);
        User assignee = requireOrgMemberUser(ctx.org(), req.assigneeUserId());
        if (assignee.getId().equals(actor.getId()) && ctx.role() != OrganizationMember.Role.OWNER) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Team leads cannot assign work to themselves");
        }
        OrgWorkAssignment work = workRepo.save(OrgWorkAssignment.builder()
                .organization(ctx.org())
                .assignee(assignee)
                .assignedBy(actor)
                .title(req.title().trim())
                .description(req.description())
                .dueDate(req.dueDate())
                .build());
        return toWorkDto(work);
    }

    @Transactional
    public OrgWorkDto updateWork(User actor, Long workId, UpdateOrgWorkRequest req) {
        PortalContext ctx = requirePortal(actor);
        OrgWorkAssignment work = workRepo.findById(workId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Work assignment not found"));
        if (!work.getOrganization().getId().equals(ctx.org().getId())) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Work assignment not found");
        }
        boolean isAssignee = work.getAssignee().getId().equals(actor.getId());
        if (!isLeadOrOwner(ctx) && !isAssignee) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Not allowed to update this assignment");
        }
        if (req.title() != null && !req.title().isBlank()) work.setTitle(req.title().trim());
        if (req.description() != null) work.setDescription(req.description());
        if (req.dueDate() != null) work.setDueDate(req.dueDate());
        if (req.status() != null) {
            work.setStatus(parseWorkStatus(req.status()));
            if (work.getStatus() == OrgWorkAssignment.Status.DONE) {
                work.setProgressPercent(100);
            }
        }
        if (req.progressPercent() != null) {
            int p = Math.max(0, Math.min(100, req.progressPercent()));
            work.setProgressPercent(p);
            if (p == 100) work.setStatus(OrgWorkAssignment.Status.DONE);
            else if (p > 0 && work.getStatus() == OrgWorkAssignment.Status.TODO) {
                work.setStatus(OrgWorkAssignment.Status.IN_PROGRESS);
            }
        }
        return toWorkDto(workRepo.save(work));
    }

    @Transactional
    public void deleteWork(User actor, Long workId) {
        PortalContext ctx = requireOwnerOrTeamLead(actor);
        OrgWorkAssignment work = workRepo.findById(workId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Work assignment not found"));
        if (!work.getOrganization().getId().equals(ctx.org().getId())) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Work assignment not found");
        }
        workRepo.delete(work);
    }

    @Transactional(readOnly = true)
    public List<OrgLeaveDto> listLeaves(User actor) {
        PortalContext ctx = requirePortal(actor);
        List<OrgMemberLeave> leaves = leaveRepo.findByOrganizationIdWithMember(ctx.org().getId());
        if (isLeadOrOwner(ctx)) {
            return leaves.stream().map(this::toLeaveDto).toList();
        }
        return leaves.stream()
                .filter(l -> l.getMember().getId().equals(actor.getId()))
                .map(this::toLeaveDto)
                .toList();
    }

    @Transactional
    public OrgLeaveDto requestLeave(User actor, RequestLeaveDto req) {
        PortalContext ctx = requirePortal(actor);
        if (req.endDate().isBefore(req.startDate())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "End date must be on or after start date");
        }
        OrgMemberLeave leave = leaveRepo.save(OrgMemberLeave.builder()
                .organization(ctx.org())
                .member(actor)
                .startDate(req.startDate())
                .endDate(req.endDate())
                .reason(req.reason().trim())
                .build());
        return toLeaveDto(leave);
    }

    @Transactional
    public OrgLeaveDto reviewLeave(User actor, Long leaveId, ReviewLeaveRequest req) {
        PortalContext ctx = requireOwnerOrTeamLead(actor);
        OrgMemberLeave leave = leaveRepo.findById(leaveId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Leave request not found"));
        if (!leave.getOrganization().getId().equals(ctx.org().getId())) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Leave request not found");
        }
        if (leave.getStatus() != OrgMemberLeave.Status.PENDING) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Leave already reviewed");
        }
        leave.setStatus(req.approved() ? OrgMemberLeave.Status.APPROVED : OrgMemberLeave.Status.REJECTED);
        leave.setReviewedBy(actor);
        return toLeaveDto(leaveRepo.save(leave));
    }

    @Transactional(readOnly = true)
    public List<MemberProgressDto> memberProgress(User actor) {
        PortalContext ctx = requirePortal(actor);
        if (!isLeadOrOwner(ctx)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only owners and team leads can view all member progress");
        }
        return orgMembers.findByOrganizationIdOrderByJoinedAtAsc(ctx.org().getId()).stream()
                .filter(m -> m.getRole() != OrganizationMember.Role.OWNER)
                .map(m -> buildProgress(ctx.org(), m))
                .toList();
    }

    @Transactional(readOnly = true)
    public OrgFullReportDto generateReport(User actor) {
        PortalContext ctx = requireOwnerOrTeamLead(actor);
        Organization org = ctx.org();
        List<OrganizationMember> members = orgMembers.findByOrganizationIdOrderByJoinedAtAsc(org.getId());
        List<OrgWorkAssignment> allWork = workRepo.findByOrganizationIdWithUsers(org.getId());
        List<OrgMemberLeave> allLeaves = leaveRepo.findByOrganizationIdWithMember(org.getId());

        List<MemberProgressDto> progress = members.stream()
                .filter(m -> m.getRole() != OrganizationMember.Role.OWNER)
                .map(m -> buildProgress(org, m))
                .toList();

        long completed = allWork.stream().filter(w -> w.getStatus() == OrgWorkAssignment.Status.DONE).count();
        long pendingLeaves = allLeaves.stream()
                .filter(l -> l.getStatus() == OrgMemberLeave.Status.PENDING).count();
        int teamLeads = (int) members.stream()
                .filter(m -> m.getRole() == OrganizationMember.Role.TEAM_LEAD).count();

        return new OrgFullReportDto(
                org.getName(),
                org.getSubscriptionPlan(),
                Instant.now(),
                members.size(),
                teamLeads,
                allWork.size(),
                completed,
                pendingLeaves,
                progress,
                allWork.stream().limit(20).map(this::toWorkDto).toList(),
                allLeaves.stream().map(this::toLeaveDto).toList());
    }

    private MemberProgressDto buildProgress(Organization org, OrganizationMember m) {
        Long userId = m.getUser().getId();
        long total = workRepo.countByOrganizationIdAndAssigneeId(org.getId(), userId);
        long done = workRepo.countByOrganizationIdAndAssigneeIdAndStatus(
                org.getId(), userId, OrgWorkAssignment.Status.DONE);
        long inProg = workRepo.countByOrganizationIdAndAssigneeIdAndStatus(
                org.getId(), userId, OrgWorkAssignment.Status.IN_PROGRESS);

        int avgProgress = 0;
        if (total > 0) {
            avgProgress = (int) workRepo.findByOrganizationIdAndAssigneeId(org.getId(), userId).stream()
                    .mapToInt(OrgWorkAssignment::getProgressPercent)
                    .average().orElse(0);
        }

        long approvedDays = leaveRepo.findByOrganizationIdWithMember(org.getId()).stream()
                .filter(l -> l.getMember().getId().equals(userId))
                .filter(l -> l.getStatus() == OrgMemberLeave.Status.APPROVED)
                .mapToLong(l -> ChronoUnit.DAYS.between(l.getStartDate(), l.getEndDate()) + 1)
                .sum();

        long pendingLeaves = leaveRepo.countByOrganizationIdAndMemberIdAndStatus(
                org.getId(), userId, OrgMemberLeave.Status.PENDING);

        return new MemberProgressDto(
                userId,
                m.getUser().getName(),
                m.getUser().getEmail(),
                m.getRole().name(),
                total,
                done,
                inProg,
                avgProgress,
                approvedDays,
                pendingLeaves);
    }

    private PortalContext requirePortal(User user) {
        return orgMembers.findByUserId(user.getId())
                .filter(m -> isPaidActive(m.getOrganization()))
                .map(m -> new PortalContext(m.getOrganization(), m.getRole()))
                .or(() -> organizations.findByOwnerId(user.getId())
                        .filter(this::isPaidActive)
                        .map(o -> new PortalContext(o, OrganizationMember.Role.OWNER)))
                .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN,
                        "Organization portal requires an active paid organization membership"));
    }

    private PortalContext requireOwner(User user) {
        PortalContext ctx = requirePortal(user);
        if (ctx.role() != OrganizationMember.Role.OWNER) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only the organization owner can do this");
        }
        return ctx;
    }

    private PortalContext requireOwnerOrTeamLead(User user) {
        PortalContext ctx = requirePortal(user);
        if (!isLeadOrOwner(ctx)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only owners and team leads can do this");
        }
        return ctx;
    }

    private boolean isLeadOrOwner(PortalContext ctx) {
        return ctx.role() == OrganizationMember.Role.OWNER
                || ctx.role() == OrganizationMember.Role.TEAM_LEAD
                || ctx.role() == OrganizationMember.Role.ADMIN;
    }

    private boolean isPaidActive(Organization org) {
        if ("FREE".equals(org.getSubscriptionPlan())) return false;
        return org.getSubscriptionExpiresAt() == null
                || org.getSubscriptionExpiresAt().isAfter(Instant.now());
    }

    private OrganizationMember loadOrgMember(Organization org, Long memberId) {
        OrganizationMember om = orgMembers.findById(memberId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Member not found"));
        if (!om.getOrganization().getId().equals(org.getId())) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Member not found");
        }
        return om;
    }

    private User requireOrgMemberUser(Organization org, Long userId) {
        if (!orgMembers.existsByOrganizationIdAndUserId(org.getId(), userId)) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Work can only be assigned to organization members");
        }
        if (org.getOwner().getId().equals(userId)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot assign work to the organization owner");
        }
        return orgMembers.findByOrganizationIdAndUserId(org.getId(), userId)
                .orElseThrow().getUser();
    }

    private OrganizationMember.Role parseRole(String role) {
        try {
            return OrganizationMember.Role.valueOf(role.toUpperCase());
        } catch (Exception e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid role: " + role);
        }
    }

    private OrgWorkAssignment.Status parseWorkStatus(String status) {
        try {
            return OrgWorkAssignment.Status.valueOf(status.toUpperCase());
        } catch (Exception e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid status: " + status);
        }
    }

    private OrgMemberDto toMemberDto(OrganizationMember m) {
        return new OrgMemberDto(
                m.getId(), m.getUser().getId(), m.getUser().getEmail(),
                m.getUser().getName(), m.getRole().name(), m.getJoinedAt());
    }

    private OrgWorkDto toWorkDto(OrgWorkAssignment w) {
        return new OrgWorkDto(
                w.getId(),
                w.getAssignee().getId(),
                w.getAssignee().getName(),
                w.getAssignee().getEmail(),
                w.getTitle(),
                w.getDescription(),
                w.getStatus().name(),
                w.getProgressPercent(),
                w.getDueDate(),
                w.getAssignedBy().getName(),
                w.getCreatedAt(),
                w.getUpdatedAt());
    }

    private OrgLeaveDto toLeaveDto(OrgMemberLeave l) {
        return new OrgLeaveDto(
                l.getId(),
                l.getMember().getId(),
                l.getMember().getName(),
                l.getMember().getEmail(),
                l.getStartDate(),
                l.getEndDate(),
                l.getReason(),
                l.getStatus().name(),
                l.getReviewedBy() != null ? l.getReviewedBy().getName() : null,
                l.getCreatedAt());
    }
}
