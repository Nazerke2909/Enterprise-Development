package com.example.homework.handler;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record ResendVerificationRequest(
        @NotBlank(message = "must not be blank")
        @Email(message = "must be a valid email")
        String email) {
}
