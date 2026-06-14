package com.taskhub.service;

import com.taskhub.exception.ApiException;
import com.taskhub.model.User;
import com.taskhub.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PersonalPinService {

    private final UserRepository users;
    private final PasswordEncoder encoder;

    public PersonalPinService(UserRepository users, PasswordEncoder encoder) {
        this.users = users;
        this.encoder = encoder;
    }

    public boolean isPinSet(User u) {
        return u.getPersonalPinHash() != null && !u.getPersonalPinHash().isBlank();
    }

    @Transactional
    public void setPin(User u, String pin, String currentPin) {
        if (pin == null || !pin.matches("\\d{4,6}")) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "PIN must be 4–6 digits");
        }
        if (isPinSet(u)) {
            if (currentPin == null || !encoder.matches(currentPin, u.getPersonalPinHash())) {
                throw new ApiException(HttpStatus.UNAUTHORIZED, "Current PIN is incorrect");
            }
        }
        u.setPersonalPinHash(encoder.encode(pin));
        users.save(u);
    }

    public void verifyPin(User u, String pin) {
        if (!isPinSet(u)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "No PIN set yet");
        }
        if (pin == null || !encoder.matches(pin, u.getPersonalPinHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Incorrect PIN");
        }
    }

    public void requirePin(User u, String pinHeader) {
        if (!isPinSet(u)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Set a PIN before accessing personal tasks");
        }
        if (pinHeader == null || pinHeader.isBlank()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "PIN required");
        }
        if (!encoder.matches(pinHeader, u.getPersonalPinHash())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Incorrect PIN");
        }
    }
}
