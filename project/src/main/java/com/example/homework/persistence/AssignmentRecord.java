package com.example.homework.persistence;

import com.example.homework.domain.AssignmentStatus;

import java.time.Instant;
import java.util.UUID;

public record AssignmentRecord(
        UUID id,
        String businessKey,
        AssignmentStatus status,
        String title,
        UUID createdBy,
        UUID courseId,
        Instant deadline,
        Integer maxPoints,
        String description) {

    public AssignmentRecord(UUID id, String businessKey, AssignmentStatus status, String title) {
        this(id, businessKey, status, title, null, null, null, null);
    }

    public AssignmentRecord(UUID id, String businessKey, AssignmentStatus status, String title, UUID createdBy) {
        this(id, businessKey, status, title, createdBy, null, null, null);
    }

    public AssignmentRecord(UUID id, String businessKey, AssignmentStatus status, String title,
                            UUID createdBy, UUID courseId, Instant deadline) {
        this(id, businessKey, status, title, createdBy, courseId, deadline, null, null);
    }

    public AssignmentRecord(UUID id, String businessKey, AssignmentStatus status, String title,
                            UUID createdBy, UUID courseId, Instant deadline, Integer maxPoints) {
        this(id, businessKey, status, title, createdBy, courseId, deadline, maxPoints, null);
    }

    public static AssignmentRecord from(AssignmentEntity entity) {
        return new AssignmentRecord(
                entity.getId(),
                entity.getBusinessKey(),
                entity.getStatus(),
                entity.getTitle(),
                entity.getCreatedBy(),
                entity.getCourseId(),
                entity.getDeadline(),
                entity.getMaxPoints(),
                entity.getDescription());
    }
}