package com.example.homework.handler;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SubmitTextRequest(
        @Schema(requiredMode = Schema.RequiredMode.REQUIRED, example = "My essay answer ...")
        @NotBlank(message = "must not be blank")
        @Size(max = 20000, message = "size must be between 0 and 20000")
        String textAnswer
) {
}
