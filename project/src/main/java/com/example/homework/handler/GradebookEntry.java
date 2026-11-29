package com.example.homework.handler;

import java.util.UUID;

/** A single student's grade for a single assignment. */
public record GradebookEntry(
        UUID assignmentId,
        String businessKey,
        String assignmentTitle,
        Integer maxPoints,
        Integer grade,
        String comment,
        boolean returned,
        boolean submitted) {
}
