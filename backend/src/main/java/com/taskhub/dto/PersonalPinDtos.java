package com.taskhub.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class PersonalPinDtos {

    public record PinStatusResponse(boolean pinSet) {}

    public record SetPinRequest(
            @NotBlank @Pattern(regexp = "\\d{4,6}") String pin,
            String currentPin) {}

    public record VerifyPinRequest(@NotBlank @Pattern(regexp = "\\d{4,6}") String pin) {}
}
