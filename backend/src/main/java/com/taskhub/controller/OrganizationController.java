package com.taskhub.controller;

import com.taskhub.dto.OrganizationDtos.*;
import com.taskhub.security.CurrentUser;
import com.taskhub.service.OrganizationPortalService;
import com.taskhub.service.OrganizationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.util.List;

@RestController
@RequestMapping("/api/organization")
public class OrganizationController {

    private final OrganizationService organizationService;
    private final OrganizationPortalService portal;
    private final CurrentUser current;

    public OrganizationController(OrganizationService organizationService,
                                  OrganizationPortalService portal,
                                  CurrentUser current) {
        this.organizationService = organizationService;
        this.portal = portal;
        this.current = current;
    }

    @GetMapping
    public OrganizationDto mine() {
        return organizationService.getMyOrganization(current.get());
    }

    @GetMapping("/overview")
    public OrganizationOverviewDto overview() {
        return organizationService.getOverview(current.get());
    }

    @GetMapping("/members")
    public List<OrgMemberDto> members() {
        return organizationService.listMembers(current.get());
    }

    @PostMapping("/members")
    public OrgMemberDto addMember(@Valid @RequestBody AddOrgMemberRequest req) {
        return organizationService.addMember(current.get(), req);
    }

    @DeleteMapping("/members/{memberId}")
    public void removeMember(@PathVariable Long memberId) {
        organizationService.removeMember(current.get(), memberId);
    }

    @PostMapping("/members/{memberId}/team-lead")
    public OrgMemberDto assignTeamLead(@PathVariable Long memberId) {
        return portal.assignTeamLead(current.get(), memberId);
    }

    @PatchMapping("/members/{memberId}/role")
    public OrgMemberDto updateMemberRole(@PathVariable Long memberId,
                                         @Valid @RequestBody UpdateOrgMemberRoleRequest req) {
        return portal.updateMemberRole(current.get(), memberId, req);
    }

    @GetMapping("/work")
    public List<OrgWorkDto> listWork() {
        return portal.listWork(current.get());
    }

    @PostMapping("/work")
    public OrgWorkDto createWork(@Valid @RequestBody CreateOrgWorkRequest req) {
        return portal.createWork(current.get(), req);
    }

    @PatchMapping("/work/{workId}")
    public OrgWorkDto updateWork(@PathVariable Long workId,
                                 @Valid @RequestBody UpdateOrgWorkRequest req) {
        return portal.updateWork(current.get(), workId, req);
    }

    @DeleteMapping("/work/{workId}")
    public void deleteWork(@PathVariable Long workId) {
        portal.deleteWork(current.get(), workId);
    }

    @GetMapping("/leave")
    public List<OrgLeaveDto> listLeaves() {
        return portal.listLeaves(current.get());
    }

    @PostMapping("/leave")
    public OrgLeaveDto requestLeave(@Valid @RequestBody RequestLeaveDto req) {
        return portal.requestLeave(current.get(), req);
    }

    @PatchMapping("/leave/{leaveId}/review")
    public OrgLeaveDto reviewLeave(@PathVariable Long leaveId,
                                   @Valid @RequestBody ReviewLeaveRequest req) {
        return portal.reviewLeave(current.get(), leaveId, req);
    }

    @GetMapping("/progress")
    public List<MemberProgressDto> memberProgress() {
        return portal.memberProgress(current.get());
    }

    @GetMapping("/report")
    public OrgFullReportDto report() {
        return portal.generateReport(current.get());
    }

    @GetMapping(value = "/report/download", produces = MediaType.TEXT_PLAIN_VALUE)
    public ResponseEntity<byte[]> downloadReport() {
        OrgFullReportDto r = portal.generateReport(current.get());
        String text = buildReportText(r);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"organization-report.txt\"")
                .body(text.getBytes(StandardCharsets.UTF_8));
    }

    private String buildReportText(OrgFullReportDto r) {
        StringBuilder sb = new StringBuilder();
        sb.append("TASKHUB PRO — ORGANIZATION REPORT\n");
        sb.append("================================\n");
        sb.append("Organization: ").append(r.organizationName()).append("\n");
        sb.append("Plan: ").append(r.plan()).append("\n");
        sb.append("Generated: ").append(r.generatedAt()).append("\n\n");
        sb.append("SUMMARY\n");
        sb.append("Members: ").append(r.totalMembers()).append("\n");
        sb.append("Team leads: ").append(r.teamLeads()).append("\n");
        sb.append("Work items: ").append(r.totalWorkItems())
                .append(" (completed: ").append(r.completedWorkItems()).append(")\n");
        sb.append("Pending leave requests: ").append(r.pendingLeaves()).append("\n\n");
        sb.append("MEMBER PROGRESS\n");
        sb.append("----------------\n");
        for (MemberProgressDto m : r.memberProgress()) {
            sb.append(m.name()).append(" (").append(m.email()).append(") — ").append(m.role()).append("\n");
            sb.append("  Assignments: ").append(m.completedAssignments()).append("/")
                    .append(m.totalAssignments()).append(" done, avg progress ")
                    .append(m.avgProgressPercent()).append("%\n");
            sb.append("  Approved leave days: ").append(m.approvedLeaveDays())
                    .append(", pending requests: ").append(m.pendingLeaveRequests()).append("\n\n");
        }
        sb.append("RECENT WORK\n");
        sb.append("-----------\n");
        for (OrgWorkDto w : r.recentWork()) {
            sb.append("- ").append(w.title()).append(" → ").append(w.assigneeName())
                    .append(" [").append(w.status()).append(" ").append(w.progressPercent()).append("%]\n");
        }
        sb.append("\nLEAVE RECORDS\n");
        sb.append("-------------\n");
        for (OrgLeaveDto l : r.leaves()) {
            sb.append("- ").append(l.memberName()).append(": ").append(l.startDate())
                    .append(" to ").append(l.endDate()).append(" — ").append(l.status()).append("\n");
        }
        return sb.toString();
    }
}
