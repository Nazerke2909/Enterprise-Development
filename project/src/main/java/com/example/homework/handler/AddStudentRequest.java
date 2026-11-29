package com.example.homework.handler;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

/**
 * Teacher adds a student to a course by username.
 */
public record AddStudentRequest(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, example = "student")
        @NotBlank(message = "must not be blank")
        String username) {
}
