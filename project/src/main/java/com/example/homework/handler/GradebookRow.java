package com.example.homework.handler;

import java.util.List;
import java.util.UUID;

/** One student's row in a course gradebook: their grade for each assignment. */
public record GradebookRow(
        UUID studentId,
        String username,
        List<GradebookEntry> entries) {
}
