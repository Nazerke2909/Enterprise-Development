package com.example.homework.handler;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, example = "student@example.com")
        @NotBlank(message = "must not be blank")
        @Email(message = "must be a valid email")
        @Size(min = 3, max = 60, message = "size must be between 3 and 60")
        String username,

        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, example = "secret123")
        @NotBlank(message = "must not be blank")
        @Size(min = 6, max = 100, message = "size must be between 6 and 100")
        String password) {

    @Override
    public String toString() {
        return "RegisterRequest[username=" + username + ", password=***]";
    }
}
