package com.example.homework.handler;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CreateAdminUserRequest(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, example = "alice")
        @NotBlank(message = "must not be blank")
        @Size(min = 3, max = 60, message = "size must be between 3 and 60")
        String username,

        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, example = "secret123")
        @NotBlank(message = "must not be blank")
        @Size(min = 6, max = 100, message = "size must be between 6 and 100")
        String password,

        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, example = "TEACHER",
                allowableValues = {"STUDENT", "TEACHER", "ADMIN"})
        @NotBlank(message = "must not be blank")
        @Pattern(regexp = "STUDENT|TEACHER|ADMIN", message = "must be one of STUDENT, TEACHER, ADMIN")
        String role) {

    @Override
    public String toString() {
        return "CreateAdminUserRequest[username=" + username + ", role=" + role + ", password=***]";
    }
}
