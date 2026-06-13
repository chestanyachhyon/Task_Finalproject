package com.taskhub.controller;

import com.taskhub.dto.AuthDtos.UserDto;
import com.taskhub.security.CurrentUser;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final CurrentUser current;
    public UserController(CurrentUser current) { this.current = current; }

    @GetMapping("/me")
    public UserDto me() { return UserDto.of(current.get()); }
}
