package com.taskhub.service;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import com.taskhub.exception.ApiException;
import com.taskhub.model.User;
import com.taskhub.repository.UserRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.Collections;

@Service
public class GoogleOAuthService {

    @Value("${app.google.client-id}")
    private String clientId;

    private final UserRepository users;
    private GoogleIdTokenVerifier verifier;

    public GoogleOAuthService(UserRepository users) { this.users = users; }

    @PostConstruct
    void init() {
        verifier();
    }

    private GoogleIdTokenVerifier verifier() {
        if (clientId == null || clientId.isBlank()) return null;
        if (this.verifier == null) {
            this.verifier = new GoogleIdTokenVerifier.Builder(new NetHttpTransport(), new GsonFactory())
                    .setAudience(Collections.singletonList(clientId.trim()))
                    .build();
        }
        return this.verifier;
    }

    public User verifyAndUpsert(String idTokenStr) {
        GoogleIdTokenVerifier v = verifier();
        if (v == null) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Google login is not configured (GOOGLE_CLIENT_ID missing)");
        }
        try {
            GoogleIdToken idToken = v.verify(idTokenStr);
            if (idToken == null) {
                throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid Google ID token");
            }
            var payload = idToken.getPayload();
            String googleId = payload.getSubject();
            String email = payload.getEmail();
            String name = (String) payload.get("name");
            String picture = (String) payload.get("picture");

            return users.findByGoogleId(googleId)
                    .or(() -> users.findByEmail(email))
                    .map(u -> {
                        u.setGoogleId(googleId);
                        if (u.getName() == null) u.setName(name);
                        if (u.getAvatarUrl() == null) u.setAvatarUrl(picture);
                        return users.save(u);
                    })
                    .orElseGet(() -> users.save(User.builder()
                            .email(email).name(name).googleId(googleId)
                            .avatarUrl(picture).role(User.Role.USER)
                            .accountType(User.AccountType.PERSONAL)
                            .build()));
        } catch (ApiException e) {
            throw e;
        } catch (Exception e) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Failed to verify Google token: " + e.getMessage());
        }
    }
}
