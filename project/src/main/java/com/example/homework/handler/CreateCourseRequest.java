package com.example.homework.handler;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CreateCourseRequest(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, example = "Algebra 101")
        @NotBlank(message = "must not be blank")
        @Size(max = 120, message = "size must be between 0 and 120")
        String title,

        @Schema(example = "Introductory algebra course")
        @Size(max = 2000, message = "size must be between 0 and 2000")
        String description
) {
}
