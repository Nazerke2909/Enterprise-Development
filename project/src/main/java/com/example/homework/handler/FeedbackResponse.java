package com.example.homework.handler;

import java.time.Instant;

public record FeedbackResponse(
        Integer grade,
        String comment,
        boolean returned,
        Instant updatedAt) {
}
