package com.example.homework.handler;

import com.example.homework.persistence.AssignmentRecord;

import java.time.Instant;
import java.util.UUID;

public record AssignmentResponse(
        UUID id,
        String businessKey,
        String status,
        String title,
        UUID createdBy,
        UUID courseId,
        Instant deadline,
        Integer maxPoints,
        String description) {

    public static AssignmentResponse from(AssignmentRecord record) {
        return new AssignmentResponse(
                record.id(),
                record.businessKey(),
                record.status().name(),
                record.title(),
                record.createdBy(),
                record.courseId(),
                record.deadline(),
                record.maxPoints(),
                record.description());
    }
}