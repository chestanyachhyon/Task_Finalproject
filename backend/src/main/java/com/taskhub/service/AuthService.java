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
        User u = users.save(User.builder()
                .email(req.email())
                .name(req.name())
                .passwordHash(encoder.encode(req.password()))
                .role(User.Role.USER)
                .build());
        organizations.ensureForOwner(u);
        return new AuthResponse(jwt.generateToken(u.getId(), u.getEmail()),
                UserDto.of(u, organizations.canAccessOrganizationPanel(u)));
    }

    public AuthResponse login(LoginRequest req) {
        User u = users.findByEmail(req.email())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));
        if (u.getPasswordHash() == null ||
                !encoder.matches(req.password(), u.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }
        return new AuthResponse(jwt.generateToken(u.getId(), u.getEmail()),
                UserDto.of(u, organizations.canAccessOrganizationPanel(u)));
    }

    @Transactional
    public AuthResponse googleLogin(GoogleLoginRequest req) {
        User u = google.verifyAndUpsert(req.credential());
        return new AuthResponse(jwt.generateToken(u.getId(), u.getEmail()),
                UserDto.of(u, organizations.canAccessOrganizationPanel(u)));
    }
}
