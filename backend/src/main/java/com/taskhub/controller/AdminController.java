package com.taskhub.controller;

import com.taskhub.dto.AdminDtos.*;
import com.taskhub.security.CurrentUser;
import com.taskhub.service.AdminService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService admin;
    private final CurrentUser current;

    public AdminController(AdminService admin, CurrentUser current) {
        this.admin = admin;
        this.current = current;
    }

    @GetMapping("/overview")
    public AdminOverviewDto overview() {
        return admin.overview(current.get());
    }

    @GetMapping("/users")
    public List<AdminUserDto> users() {
        return admin.listUsers(current.get());
    }

    @GetMapping("/teams")
    public List<AdminTeamDto> teams() {
        return admin.listTeams(current.get());
    }

    @GetMapping("/activities")
    public List<AdminActivityDto> activities(
            @RequestParam(defaultValue = "50") int limit) {
        return admin.listActivities(current.get(), limit);
    }

    @GetMapping("/organizations/analytics")
    public AdminOrgAnalyticsDto organizationAnalytics() {
        return admin.organizationAnalytics(current.get());
    }

    @GetMapping("/organizations/details")
    public List<AdminOrganizationDetailDto> organizationDetails() {
        return admin.organizationDetails(current.get());
    }

    @GetMapping("/revenue")
    public AdminRevenueDashboardDto revenueDashboard() {
        return admin.revenueDashboard(current.get());
    }
}
