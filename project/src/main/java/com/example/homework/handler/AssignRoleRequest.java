package com.example.homework.handler;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

/** Admin request to assign a new role to a user. */
public record AssignRoleRequest(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, example = "TEACHER",
                allowableValues = {"STUDENT", "TEACHER", "ADMIN"})
        @NotBlank(message = "must not be blank")
        @Pattern(regexp = "STUDENT|TEACHER|ADMIN", message = "must be one of STUDENT, TEACHER, ADMIN")
        String role
) {
}
