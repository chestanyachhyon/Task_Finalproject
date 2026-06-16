package com.taskhub.controller;

import com.taskhub.dto.OrganizationDtos.*;
import com.taskhub.security.CurrentUser;
import com.taskhub.service.OrganizationService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/organization")
public class OrganizationController {

    private final OrganizationService organizationService;
    private final CurrentUser current;

    public OrganizationController(OrganizationService organizationService, CurrentUser current) {
        this.organizationService = organizationService;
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
}
