package com.example.homework.handler;

import com.example.homework.persistence.SubmissionRecord;

import java.time.Instant;
import java.util.UUID;

public record SubmissionResponse(
        UUID id,
        UUID assignmentId,
        UUID studentId,
        String textAnswer,
        String fileName,
        Instant submittedAt,
        String studentUsername) {

    public static SubmissionResponse from(SubmissionRecord record) {
        return new SubmissionResponse(
                record.id(),
                record.assignmentId(),
                record.studentId(),
                record.textAnswer(),
                record.fileName(),
                record.submittedAt(),
                record.studentUsername());
    }
}
