package com.taskhub.service;

import com.taskhub.config.JwtUtil;
import com.taskhub.dto.AuthDtos.UserDto;
import com.taskhub.dto.AuthDtos.OrgCodePreviewDto;
import com.taskhub.dto.OrganizationDtos.*;
import com.taskhub.dto.PaymentDtos.GuestPaymentResultDto;
import com.taskhub.exception.ApiException;
import com.taskhub.model.*;
import com.taskhub.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class OrganizationService {

    private static final Logger log = LoggerFactory.getLogger(OrganizationService.class);
    private static final String TEMP_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";

    private final OrganizationRepository organizations;
    private final OrganizationMemberRepository orgMembers;
    private final UserRepository users;
    private final ProjectRepository projects;
    private final ProjectMemberRepository projectMembers;
    private final ProjectInviteRepository projectInvites;
    private final PasswordEncoder encoder;
    private final EmailService email;
    private final JwtUtil jwt;

    public OrganizationService(OrganizationRepository organizations,
                               OrganizationMemberRepository orgMembers,
                               UserRepository users,
                               ProjectRepository projects,
                               ProjectMemberRepository projectMembers,
                               ProjectInviteRepository projectInvites,
                               PasswordEncoder encoder,
                               EmailService email,
                               JwtUtil jwt) {
        this.organizations = organizations;
        this.orgMembers = orgMembers;
        this.users = users;
        this.projects = projects;
        this.projectMembers = projectMembers;
        this.projectInvites = projectInvites;
        this.encoder = encoder;
        this.email = email;
        this.jwt = jwt;
    }

    @Transactional
    public Organization ensureForOwner(User owner) {
        return organizations.findByOwnerId(owner.getId())
                .orElseGet(() -> createFreeOrganization(owner));
    }

    @Transactional
    public Organization createFreeOrganization(User owner) {
        Organization org = organizations.save(Organization.builder()
                .name((owner.getName() != null ? owner.getName() : owner.getEmail()) + "'s Organization")
                .owner(owner)
                .subscriptionPlan("FREE")
                .seatLimit(3)
                .joinCode(generateJoinCode())
                .build());
        orgMembers.save(OrganizationMember.builder()
                .organization(org)
                .user(owner)
                .role(OrganizationMember.Role.OWNER)
                .build());
        return org;
    }

    @Transactional
    public Organization activateFromPayment(User owner, Payment payment, String orgName) {
        Organization org = organizations.findByOwnerId(owner.getId())
                .orElseGet(() -> Organization.builder().owner(owner).build());
        org.setName(orgName != null && !orgName.isBlank() ? orgName.trim()
                : owner.getEmail() + "'s Organization");
        org.setSubscriptionPlan(payment.getPlan());
        org.setSeatLimit(payment.getTeamSize());
        org.setSubscriptionExpiresAt(Instant.now().plus(30, ChronoUnit.DAYS));
        if (org.getJoinCode() == null || org.getJoinCode().isBlank()) {
            org.setJoinCode(generateJoinCode());
        }
        org = organizations.save(org);

        if (!orgMembers.existsByOrganizationIdAndUserId(org.getId(), owner.getId())) {
            orgMembers.save(OrganizationMember.builder()
                    .organization(org)
                    .user(owner)
                    .role(OrganizationMember.Role.OWNER)
                    .build());
        }

        owner.setSubscriptionPlan(payment.getPlan());
        owner.setSubscriptionTeamSize(payment.getTeamSize());
        owner.setSubscriptionExpiresAt(org.getSubscriptionExpiresAt());
        users.save(owner);

        payment.setOrganization(org);
        return org;
    }

    @Transactional
    public OrganizationDto getMyOrganization(User user) {
        Organization org = requirePaidOrgOwner(user);
        return toDto(org, "OWNER");
    }

    @Transactional(readOnly = true)
    public OrganizationOverviewDto getOverview(User user) {
        Organization org = requirePaidOrgPortal(user, true);
        long seatsUsed = orgMembers.countByOrganizationId(org.getId());
        OrganizationDto orgDto = new OrganizationDto(
                org.getId(), org.getName(), org.getSubscriptionPlan(),
                org.getSeatLimit(), (int) seatsUsed, org.getSubscriptionExpiresAt(),
                orgMembers.findByOrganizationIdAndUserId(org.getId(), user.getId())
                        .map(m -> m.getRole().name()).orElse("MEMBER"),
                orgMembers.findByOrganizationIdAndUserId(org.getId(), user.getId())
                        .filter(m -> m.getRole() == OrganizationMember.Role.OWNER)
                        .map(m -> org.getJoinCode())
                        .orElse(null));

        List<Project> orgProjects = projects.findByOwnerIdOrderByCreatedAtDesc(org.getOwner().getId());
        int totalMembers = 0;
        int pendingInvites = 0;
        List<ProjectSummaryDto> summaries = new ArrayList<>();

        for (Project p : orgProjects) {
            var members = projectMembers.findByProjectIdWithUser(p.getId());
            var pending = projectInvites.findByProjectIdAndStatus(p.getId(), ProjectInvite.Status.PENDING);
            totalMembers += members.size();
            pendingInvites += (int) pending.stream().filter(ProjectInvite::isPendingAndActive).count();

            summaries.add(new ProjectSummaryDto(
                    p.getId(), p.getKey(), p.getName(),
                    members.size(),
                    (int) pending.stream().filter(ProjectInvite::isPendingAndActive).count(),
                    members.stream().map(m -> new ProjectMemberSummaryDto(
                            m.getUser().getId(),
                            m.getUser().getEmail(),
                            m.getUser().getName(),
                            m.getRole().name())).toList()));
        }

        return new OrganizationOverviewDto(
                orgDto, orgProjects.size(), totalMembers, pendingInvites, summaries);
    }

    @Transactional(readOnly = true)
    public List<OrgMemberDto> listMembers(User user) {
        Organization org = requirePaidOrgPortal(user, false);
        return orgMembers.findByOrganizationIdOrderByJoinedAtAsc(org.getId()).stream()
                .map(m -> new OrgMemberDto(
                        m.getId(),
                        m.getUser().getId(),
                        m.getUser().getEmail(),
                        m.getUser().getName(),
                        m.getRole().name(),
                        m.getJoinedAt()))
                .toList();
    }

    @Transactional
    public OrgMemberDto addMember(User actor, AddOrgMemberRequest req) {
        Organization org = requirePaidOrgOwner(actor);
        String emailAddr = req.email().trim().toLowerCase();

        if (emailAddr.equalsIgnoreCase(actor.getEmail())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "You are already the organization owner");
        }

        long seatsUsed = orgMembers.countByOrganizationId(org.getId());
        Optional<User> existingUser = users.findByEmailIgnoreCase(emailAddr);

        if (existingUser.isPresent()
                && orgMembers.existsByOrganizationIdAndUserId(org.getId(), existingUser.get().getId())) {
            throw new ApiException(HttpStatus.CONFLICT, "User is already in this organization");
        }

        if (seatsUsed >= org.getSeatLimit()) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Seat limit reached (" + org.getSeatLimit() + "). Upgrade your plan to add more members.");
        }

        User memberUser;
        boolean credentialsEmailed = false;
        String plainPassword = null;

        if (existingUser.isPresent()) {
            memberUser = existingUser.get();
        } else {
            plainPassword = generateTemporaryPassword();
            memberUser = users.save(User.builder()
                    .email(emailAddr)
                    .name(req.name() != null && !req.name().isBlank() ? req.name().trim() : emailAddr)
                    .passwordHash(encoder.encode(plainPassword))
                    .role(User.Role.USER)
                    .accountType(User.AccountType.ORGANIZATION)
                    .build());
            var sendResult = email.sendWelcomeCredentials(
                    emailAddr, memberUser.getName(), plainPassword, org.getName());
            credentialsEmailed = sendResult.sent();
            if (!credentialsEmailed) {
                log.warn("Welcome email failed for {}: {}", emailAddr, sendResult.failureReason());
            }
        }

        OrganizationMember om = orgMembers.save(OrganizationMember.builder()
                .organization(org)
                .user(memberUser)
                .role(OrganizationMember.Role.MEMBER)
                .build());

        return new OrgMemberDto(
                om.getId(), memberUser.getId(), memberUser.getEmail(),
                memberUser.getName(), om.getRole().name(), om.getJoinedAt());
    }

    @Transactional
    public void removeMember(User actor, Long memberId) {
        Organization org = requirePaidOrgOwner(actor);
        OrganizationMember om = orgMembers.findById(memberId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Member not found"));
        if (!om.getOrganization().getId().equals(org.getId())) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Member not found");
        }
        if (om.getRole() == OrganizationMember.Role.OWNER) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot remove the organization owner");
        }
        orgMembers.delete(om);
    }

    public void checkCanAddMember(User orgOwner, String emailAddr) {
        Organization org = organizations.findByOwnerId(orgOwner.getId()).orElse(null);
        if (org == null) return;

        if (isSubscriptionExpired(org)) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Organization subscription has expired. Renew your plan to invite members.");
        }

        Optional<User> existing = users.findByEmailIgnoreCase(emailAddr);
        if (existing.isPresent()
                && orgMembers.existsByOrganizationIdAndUserId(org.getId(), existing.get().getId())) {
            return;
        }

        long seatsUsed = orgMembers.countByOrganizationId(org.getId());
        if (seatsUsed >= org.getSeatLimit()) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Organization seat limit reached (" + org.getSeatLimit()
                            + "). Remove a member or upgrade your plan.");
        }
    }

    @Transactional
    public void enrollOnProjectAccept(User projectOwner, User acceptedUser) {
        Organization org = organizations.findByOwnerId(projectOwner.getId()).orElse(null);
        if (org == null) return;
        if (orgMembers.existsByOrganizationIdAndUserId(org.getId(), acceptedUser.getId())) return;

        long seatsUsed = orgMembers.countByOrganizationId(org.getId());
        if (seatsUsed >= org.getSeatLimit()) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Organization seat limit reached. Contact the organization owner.");
        }

        orgMembers.save(OrganizationMember.builder()
                .organization(org)
                .user(acceptedUser)
                .role(OrganizationMember.Role.MEMBER)
                .build());
    }

    @Transactional
    public User provisionGuestAccount(Payment payment, String plainPassword) {
        String emailAddr = payment.getPayerEmail().trim().toLowerCase();
        if (users.existsByEmail(emailAddr)) {
            throw new ApiException(HttpStatus.CONFLICT,
                    "An account with this email already exists. Sign in and upgrade from checkout.");
        }

        User user = users.save(User.builder()
                .email(emailAddr)
                .name(emailAddr.split("@")[0])
                .passwordHash(encoder.encode(plainPassword))
                .role(User.Role.USER)
                .accountType(User.AccountType.ORGANIZATION)
                .subscriptionPlan(payment.getPlan())
                .subscriptionTeamSize(payment.getTeamSize())
                .subscriptionExpiresAt(Instant.now().plus(30, ChronoUnit.DAYS))
                .build());

        Organization org = activateFromPayment(user, payment, payment.getOrganizationName());
        payment.setUser(user);
        user = users.findById(user.getId()).orElseThrow();

        log.info("Guest account provisioned: {} org={}", emailAddr, org.getName());
        return user;
    }

    @Transactional(readOnly = true)
    public GuestPaymentResultDto buildGuestResult(Payment payment, User user, boolean credentialsEmailed) {
        String token = user != null ? jwt.generateToken(user.getId(), user.getEmail()) : null;
        UserDto userDto = user != null ? toUserDto(user) : null;
        return new GuestPaymentResultDto(
                payment.getTransactionUuid(),
                payment.getPlan(),
                payment.getTeamSize(),
                payment.getTotalAmount(),
                payment.getStatus().name(),
                payment.getEsewaRefId(),
                payment.getStatus() == Payment.Status.COMPLETE
                        ? "Payment successful. Your organization is ready."
                        : "Payment status: " + payment.getStatus().name(),
                credentialsEmailed,
                token,
                userDto);
    }

    @Transactional(readOnly = true)
    public boolean canAccessOrganizationPanel(User user) {
        return organizations.findByOwnerId(user.getId())
                .filter(this::isPaidActive)
                .isPresent();
    }

    @Transactional(readOnly = true)
    public String getOrgPortalRole(User user) {
        return orgMembers.findByUserId(user.getId())
                .filter(m -> isPaidActive(m.getOrganization()))
                .map(m -> m.getRole().name())
                .or(() -> organizations.findByOwnerId(user.getId())
                        .filter(this::isPaidActive)
                        .map(o -> OrganizationMember.Role.OWNER.name()))
                .orElse(null);
    }

    @Transactional(readOnly = true)
    public UserDto toUserDto(User user) {
        return UserDto.of(user, canAccessOrganizationPanel(user), getOrgPortalRole(user));
    }

    private boolean isPaidActive(Organization org) {
        if ("FREE".equals(org.getSubscriptionPlan())) return false;
        return !isSubscriptionExpired(org);
    }

    public boolean canManageOrganization(User user) {
        Organization org = resolveOrganizationForUser(user);
        if (org == null) return false;
        return orgMembers.findByOrganizationIdAndUserId(org.getId(), user.getId())
                .map(m -> m.getRole() == OrganizationMember.Role.OWNER
                        || m.getRole() == OrganizationMember.Role.ADMIN)
                .orElse(false);
    }

    private Organization requirePaidOrgOwner(User user) {
        Organization org = organizations.findByOwnerId(user.getId())
                .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN,
                        "Organization panel requires a paid subscription. Pay with eSewa or upgrade from Checkout."));
        if (!isPaidActive(org)) {
            if ("FREE".equals(org.getSubscriptionPlan())) {
                throw new ApiException(HttpStatus.FORBIDDEN,
                        "Organization panel requires a paid subscription. Upgrade your plan to access.");
            }
            throw new ApiException(HttpStatus.FORBIDDEN,
                    "Your organization subscription has expired. Renew to continue.");
        }
        return org;
    }

    private Organization requirePaidOrgPortal(User user, boolean leadOrOwnerOnly) {
        String roleStr = getOrgPortalRole(user);
        if (roleStr == null) {
            throw new ApiException(HttpStatus.FORBIDDEN,
                    "Organization portal requires an active paid organization membership");
        }
        if (leadOrOwnerOnly) {
            OrganizationMember.Role role = OrganizationMember.Role.valueOf(roleStr);
            if (role != OrganizationMember.Role.OWNER
                    && role != OrganizationMember.Role.TEAM_LEAD
                    && role != OrganizationMember.Role.ADMIN) {
                throw new ApiException(HttpStatus.FORBIDDEN,
                        "Only owners and team leads can access this section");
            }
        }
        return organizations.findByOwnerId(user.getId())
                .or(() -> orgMembers.findByUserId(user.getId()).map(OrganizationMember::getOrganization))
                .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN, "Organization not found"));
    }

    private Organization resolveOrganizationForUser(User user) {
        return organizations.findByOwnerId(user.getId())
                .or(() -> orgMembers.findByUserId(user.getId()).map(OrganizationMember::getOrganization))
                .orElse(null);
    }

    @Transactional
    public void joinWithCode(User user, String rawCode) {
        String code = rawCode != null ? rawCode.trim() : "";
        if (code.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Organization code is required");
        }
        Organization org = organizations.findByJoinCodeIgnoreCase(code)
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid organization code"));
        if (!isPaidActive(org)) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "This organization is not accepting new members. Ask the owner to renew the subscription.");
        }
        if (orgMembers.existsByOrganizationIdAndUserId(org.getId(), user.getId())) {
            return;
        }
        if (organizations.findByOwnerId(user.getId()).filter(o -> o.getId().equals(org.getId())).isPresent()) {
            return;
        }
        long seatsUsed = orgMembers.countByOrganizationId(org.getId());
        if (seatsUsed >= org.getSeatLimit()) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Organization seat limit reached. Ask the owner to upgrade the plan.");
        }
        orgMembers.save(OrganizationMember.builder()
                .organization(org)
                .user(user)
                .role(OrganizationMember.Role.MEMBER)
                .build());
    }

    @Transactional(readOnly = true)
    public OrgCodePreviewDto previewJoinCode(String rawCode) {
        String code = rawCode != null ? rawCode.trim() : "";
        if (code.isBlank()) {
            return new OrgCodePreviewDto(null, null, false);
        }
        return organizations.findByJoinCodeIgnoreCase(code)
                .map(org -> new OrgCodePreviewDto(
                        org.getName(),
                        org.getSubscriptionPlan(),
                        isPaidActive(org)))
                .orElse(new OrgCodePreviewDto(null, null, false));
    }

    private OrganizationDto toDto(Organization org, String role) {
        long seatsUsed = orgMembers.countByOrganizationId(org.getId());
        String joinCode = "OWNER".equals(role) ? org.getJoinCode() : null;
        return new OrganizationDto(
                org.getId(), org.getName(), org.getSubscriptionPlan(),
                org.getSeatLimit(), (int) seatsUsed, org.getSubscriptionExpiresAt(), role, joinCode);
    }

    private String generateJoinCode() {
        SecureRandom random = new SecureRandom();
        String chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        for (int attempt = 0; attempt < 30; attempt++) {
            StringBuilder sb = new StringBuilder("THUB-");
            for (int i = 0; i < 6; i++) {
                sb.append(chars.charAt(random.nextInt(chars.length())));
            }
            String code = sb.toString();
            if (organizations.findByJoinCodeIgnoreCase(code).isEmpty()) {
                return code;
            }
        }
        throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not generate organization code");
    }

    private boolean isSubscriptionExpired(Organization org) {
        return org.getSubscriptionExpiresAt() != null
                && org.getSubscriptionExpiresAt().isBefore(Instant.now())
                && !"FREE".equals(org.getSubscriptionPlan());
    }

    public String generateTemporaryPassword() {
        SecureRandom random = new SecureRandom();
        StringBuilder sb = new StringBuilder(10);
        for (int i = 0; i < 10; i++) {
            sb.append(TEMP_CHARS.charAt(random.nextInt(TEMP_CHARS.length())));
        }
        return sb.toString();
    }
}
