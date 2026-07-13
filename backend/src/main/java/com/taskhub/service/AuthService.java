package com.taskhub.service;

import com.taskhub.config.JwtUtil;
import com.taskhub.dto.AuthDtos.*;
import com.taskhub.exception.ApiException;
import com.taskhub.model.User;
import com.taskhub.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtUtil jwt;
    private final GoogleOAuthService google;
    private final OrganizationService organizations;

    public AuthService(UserRepository users, PasswordEncoder encoder,
                       JwtUtil jwt, GoogleOAuthService google,
                       OrganizationService organizations) {
        this.users = users; this.encoder = encoder; this.jwt = jwt;
        this.google = google; this.organizations = organizations;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (users.existsByEmail(req.email())) {
            throw new ApiException(HttpStatus.CONFLICT, "Email already registered");
        }

        String accountType = normalizeAccountType(req.accountType());
        if ("ORGANIZATION".equals(accountType)) {
            String code = resolveOrganizationCode(req);
            if (code == null) {
                throw new ApiException(HttpStatus.BAD_REQUEST,
                        "Organization code is required to join as a team member");
            }
            OrgCodePreviewDto preview = organizations.previewJoinCode(code);
            if (!preview.valid()) {
                throw new ApiException(HttpStatus.BAD_REQUEST,
                        "Invalid or inactive organization code");
            }
        }

        User u = users.save(User.builder()
                .email(req.email().trim().toLowerCase())
                .name(req.name().trim())
                .passwordHash(encoder.encode(req.password()))
                .role(User.Role.USER)
                .accountType("ORGANIZATION".equals(accountType)
                        ? User.AccountType.ORGANIZATION
                        : User.AccountType.PERSONAL)
                .build());

        if ("ORGANIZATION".equals(accountType)) {
            organizations.joinWithCode(u, resolveOrganizationCode(req));
        }

        touchLastLogin(u);
        return new AuthResponse(jwt.generateToken(u.getId(), u.getEmail()),
                organizations.toUserDto(u));
    }

    @Transactional(readOnly = true)
    public OrgCodePreviewDto previewOrganizationCode(String code) {
        return organizations.previewJoinCode(code);
    }

    @Transactional
    public AuthResponse login(LoginRequest req) {
        User u = users.findByEmail(req.email())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));
        if (u.getPasswordHash() == null ||
                !encoder.matches(req.password(), u.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }
        touchLastLogin(u);
        return new AuthResponse(jwt.generateToken(u.getId(), u.getEmail()),
                organizations.toUserDto(u));
    }

    @Transactional
    public AuthResponse googleLogin(GoogleLoginRequest req) {
        User u = google.verifyAndUpsert(req.credential());
        touchLastLogin(u);
        return new AuthResponse(jwt.generateToken(u.getId(), u.getEmail()),
                organizations.toUserDto(u));
    }

    private String normalizeAccountType(String raw) {
        if (raw == null || raw.isBlank()) {
            return "PERSONAL";
        }
        String type = raw.trim().toUpperCase();
        if (!"PERSONAL".equals(type) && !"ORGANIZATION".equals(type)) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Account type must be PERSONAL or ORGANIZATION");
        }
        return type;
    }

    private String resolveOrganizationCode(RegisterRequest req) {
        if (req.organizationCode() != null && !req.organizationCode().isBlank()) {
            return req.organizationCode().trim();
        }
        if (req.inviteToken() != null && !req.inviteToken().isBlank()) {
            return req.inviteToken().trim();
        }
        return null;
    }

    private void touchLastLogin(User u) {
        u.setLastLoginAt(java.time.Instant.now());
        users.save(u);
    }
}
