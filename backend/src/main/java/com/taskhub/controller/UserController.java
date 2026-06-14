package com.taskhub.controller;

import com.taskhub.dto.AuthDtos.UserDto;
import com.taskhub.dto.PersonalPinDtos.*;
import com.taskhub.security.CurrentUser;
import com.taskhub.service.PersonalPinService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final CurrentUser current;
    private final PersonalPinService pinService;

    public UserController(CurrentUser current, PersonalPinService pinService) {
        this.current = current;
        this.pinService = pinService;
    }

    @GetMapping("/me")
    public UserDto me() { return UserDto.of(current.get()); }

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
