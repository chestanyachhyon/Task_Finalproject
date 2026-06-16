package com.taskhub.controller;

import com.taskhub.dto.AuthDtos.ChangePasswordRequest;
import com.taskhub.dto.AuthDtos.UserDto;
import com.taskhub.dto.PersonalPinDtos.*;
import com.taskhub.model.User;
import com.taskhub.security.CurrentUser;
import com.taskhub.service.OrganizationService;
import com.taskhub.service.PasswordService;
import com.taskhub.service.PersonalPinService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final CurrentUser current;
    private final PersonalPinService pinService;
    private final PasswordService passwordService;
    private final OrganizationService organizationService;

    public UserController(CurrentUser current, PersonalPinService pinService,
                          PasswordService passwordService,
                          OrganizationService organizationService) {
        this.current = current;
        this.pinService = pinService;
        this.passwordService = passwordService;
        this.organizationService = organizationService;
    }

    @GetMapping("/me")
    public UserDto me() {
        User user = current.get();
        return UserDto.of(user, organizationService.canAccessOrganizationPanel(user));
    }

    @PostMapping("/me/password")
    public void changePassword(@Valid @RequestBody ChangePasswordRequest req) {
        passwordService.changePassword(current.get(), req);
    }

    @GetMapping("/me/personal-pin/status")
    public PinStatusResponse pinStatus() {
        return new PinStatusResponse(pinService.isPinSet(current.get()));
    }

    @PostMapping("/me/personal-pin")
    public void setPin(@Valid @RequestBody SetPinRequest req) {
        pinService.setPin(current.get(), req.pin(), req.currentPin());
    }

    @PostMapping("/me/personal-pin/verify")
    public void verifyPin(@Valid @RequestBody VerifyPinRequest req) {
        pinService.verifyPin(current.get(), req.pin());
    }
}
