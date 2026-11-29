package com.example.homework.handler;

import java.util.List;
import java.util.UUID;

public record GradebookResponse(
        UUID courseId,
        String courseTitle,
        List<GradebookRow> rows) {
}
