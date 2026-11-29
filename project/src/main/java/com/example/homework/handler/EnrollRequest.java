package com.example.homework.handler;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

public record EnrollRequest(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, example = "MATH-2026")
        @NotBlank(message = "must not be blank")
        String inviteCode
) {
}
