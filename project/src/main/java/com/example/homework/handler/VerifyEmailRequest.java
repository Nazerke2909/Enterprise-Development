package com.example.homework.handler;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record VerifyEmailRequest(
        @NotBlank(message = "must not be blank")
        @Email(message = "must be a valid email")
        String email,
        @NotBlank(message = "must not be blank")
        @Pattern(regexp = "\\d{6}", message = "must contain exactly 6 digits")
        String code) {
}
