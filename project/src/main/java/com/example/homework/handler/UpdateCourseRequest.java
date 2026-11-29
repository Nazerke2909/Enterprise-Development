package com.example.homework.handler;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Size;

/**
 * Teacher edits a course: title and/or description. Null fields are left unchanged.
 */
public record UpdateCourseRequest(
        @Schema(example = "Algebra 101 (revised)")
        @Size(max = 120, message = "size must be between 0 and 120")
        String title,

        @Schema(example = "Updated description")
        @Size(max = 2000, message = "size must be between 0 and 2000")
        String description) {
}
