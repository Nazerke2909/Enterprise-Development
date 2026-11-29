package com.example.homework.persistence;

import java.time.Instant;
import java.util.UUID;

public record SubmissionRecord(
        UUID id,
        UUID assignmentId,
        UUID studentId,
        String textAnswer,
        String fileName,
        Instant submittedAt) {

    public static SubmissionRecord from(SubmissionEntity entity) {
        return new SubmissionRecord(
                entity.getId(),
                entity.getAssignmentId(),
                entity.getStudentId(),
                entity.getTextAnswer(),
                entity.getFileName(),
                entity.getSubmittedAt());
    }
}
