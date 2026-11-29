package com.example.homework.handler;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

public record GradeRequest(
        @Min(value = 0, message = "must be at least 0")
        @Max(value = 100, message = "must be at most 100")
        Integer grade,

        @Size(max = 4000, message = "size must be between 0 and 4000")
        String comment
) {
}
