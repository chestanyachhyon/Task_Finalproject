package com.taskhub.service;

import com.taskhub.dto.AuthDtos.ChangePasswordRequest;
import com.taskhub.dto.AuthDtos.ForgotPasswordRequest;
import com.taskhub.dto.AuthDtos.ForgotPasswordResponse;
import com.taskhub.exception.ApiException;
import com.taskhub.model.User;
import com.taskhub.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.Optional;

@Service
public class PasswordService {

    private static final String TEMP_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
    private static final int TEMP_LENGTH = 10;

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final EmailService email;

    public PasswordService(UserRepository users, PasswordEncoder encoder, EmailService email) {
        this.users = users;
        this.encoder = encoder;
        this.email = email;
    }

    @Transactional
    public ForgotPasswordResponse forgotPassword(ForgotPasswordRequest req) {
        String emailAddr = req.email().trim().toLowerCase();
        Optional<User> userOpt = users.findByEmailIgnoreCase(emailAddr);

        String genericMsg = "If this email is registered, a temporary password has been sent. "
                + "Check your inbox and spam folder, then sign in and change your password in Profile.";

        if (userOpt.isEmpty()) {
            return new ForgotPasswordResponse(genericMsg, false);
        }

        User user = userOpt.get();
        String tempPassword = generateTemporaryPassword();
        String previousHash = user.getPasswordHash();
        user.setPasswordHash(encoder.encode(tempPassword));
        users.save(user);

        var sendResult = email.sendTemporaryPassword(
                user.getEmail(),
                user.getName() != null ? user.getName() : user.getEmail(),
                tempPassword);

        if (!sendResult.sent()) {
            user.setPasswordHash(previousHash);
            users.save(user);
            return new ForgotPasswordResponse(
                    "Could not send email: " + sendResult.failureReason(),
                    false);
        }

        return new ForgotPasswordResponse(
                "Temporary password sent to " + user.getEmail()
                        + ". Sign in with it, then change your password in Profile.",
                true);
    }

    @Transactional
    public void changePassword(User user, ChangePasswordRequest req) {
        User managed = users.findById(user.getId()).orElseThrow();

        if (managed.getPasswordHash() == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "No password set for this account. Use Forgot password on the login page.");
        }
        if (!encoder.matches(req.currentPassword(), managed.getPasswordHash())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Current password is incorrect");
        }
        if (encoder.matches(req.newPassword(), managed.getPasswordHash())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "New password must be different from current password");
        }

        managed.setPasswordHash(encoder.encode(req.newPassword()));
        users.save(managed);
    }

    public boolean hasPassword(User user) {
        return user.getPasswordHash() != null;
    }

    private String generateTemporaryPassword() {
        SecureRandom random = new SecureRandom();
        StringBuilder sb = new StringBuilder(TEMP_LENGTH);
        for (int i = 0; i < TEMP_LENGTH; i++) {
            sb.append(TEMP_CHARS.charAt(random.nextInt(TEMP_CHARS.length())));
        }
        return sb.toString();
    }
}
