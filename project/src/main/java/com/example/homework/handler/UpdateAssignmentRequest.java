package com.example.homework.handler;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

import java.time.Instant;

/**
 * Teacher edits an existing assignment: title, description, deadline and/or maximum points.
 * Any field left null keeps its current value.
 */
public record UpdateAssignmentRequest(
        @Schema(maxLength = 120, example = "Essay (revised)")
        @Size(max = 120, message = "size must be between 0 and 120")
        String title,

        @Schema(description = "New deadline", example = "2026-06-15T23:59:00Z")
        Instant deadline,

        @Schema(description = "New maximum points", example = "50")
        @Min(value = 1, message = "must be at least 1")
        @Max(value = 10000, message = "must be at most 10000")
        Integer maxPoints,

        @Schema(description = "New assignment description", maxLength = 2000)
        @Size(max = 2000, message = "size must be between 0 and 2000")
        String description) {
}
