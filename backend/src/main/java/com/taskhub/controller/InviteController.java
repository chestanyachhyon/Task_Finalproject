package com.taskhub.controller;

import com.taskhub.dto.InviteDtos.AcceptInviteResponse;
import com.taskhub.dto.InviteDtos.MyInviteDto;
import com.taskhub.security.CurrentUser;
import com.taskhub.service.ProjectInviteService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/invites")
public class InviteController {

    private final ProjectInviteService invites;
    private final CurrentUser current;

    public InviteController(ProjectInviteService invites, CurrentUser current) {
        this.invites = invites;
        this.current = current;
    }

    @GetMapping("/mine")
    public List<MyInviteDto> myPending() {
        return invites.listMyPendingInvites(current.get());
    }

    @GetMapping("/mine/count")
    public Map<String, Integer> myPendingCount() {
        return Map.of("count", invites.listMyPendingInvites(current.get()).size());
    }

    @PostMapping("/{id}/accept")
    public AcceptInviteResponse acceptById(@PathVariable Long id) {
        return invites.acceptById(current.get(), id);
    }

    @PostMapping("/{id}/decline")
    public Map<String, String> declineById(@PathVariable Long id) {
        invites.declineById(current.get(), id);
        return Map.of("message", "Invite declined");
    }

    @PostMapping("/accept/{token}")
    public AcceptInviteResponse acceptByToken(@PathVariable String token) {
        return invites.acceptByToken(current.get(), token);
    }

    /** Decline from email link — no login required (token is the secret). */
    @PostMapping("/decline/{token}")
    public Map<String, String> declineByTokenPublic(@PathVariable String token) {
        invites.declineByToken(token);
        return Map.of("message", "Invite declined");
    }
}
