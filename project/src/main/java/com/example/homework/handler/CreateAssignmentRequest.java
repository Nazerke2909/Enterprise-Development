package com.example.homework.handler;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.UUID;

public record CreateAssignmentRequest(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, example = "HW-1001")
        @NotBlank(message = "must not be blank")
        String businessKey,

        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, maxLength = 120, example = "Essay")
        @NotBlank(message = "must not be blank")
        @Size(max = 120, message = "size must be between 0 and 120")
        String title,

        @Schema(description = "Optional course this assignment belongs to")
        UUID courseId,

                @Schema(description = "Optional submission deadline", example = "2026-06-01T23:59:00Z")
        Instant deadline,

        @Schema(description = "Optional maximum points for the assignment", example = "100")
        @Min(value = 1, message = "must be at least 1")
        @Max(value = 10000, message = "must be at most 10000")
        Integer maxPoints,

        @Schema(description = "Optional assignment description", maxLength = 2000)
        @Size(max = 2000, message = "size must be between 0 and 2000")
        String description) {
}
