package com.taskhub.controller;

import com.taskhub.dto.AuthDtos.*;
import com.taskhub.service.AuthService;
import com.taskhub.service.PasswordService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService auth;
    private final PasswordService passwords;

    public AuthController(AuthService auth, PasswordService passwords) {
        this.auth = auth;
        this.passwords = passwords;
    }

    @PostMapping("/register")
    public AuthResponse register(@Valid @RequestBody RegisterRequest req) { return auth.register(req); }

    @GetMapping("/org-code/{code}")
    public OrgCodePreviewDto previewOrgCode(@PathVariable String code) {
        return auth.previewOrganizationCode(code);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) { return auth.login(req); }

    @PostMapping("/google")
    public AuthResponse google(@Valid @RequestBody GoogleLoginRequest req) { return auth.googleLogin(req); }

    @PostMapping("/forgot-password")
    public ForgotPasswordResponse forgotPassword(@Valid @RequestBody ForgotPasswordRequest req) {
        return passwords.forgotPassword(req);
    }
}
