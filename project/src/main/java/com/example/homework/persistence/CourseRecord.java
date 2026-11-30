package com.example.homework.persistence;

import java.time.Instant;
import java.util.UUID;

public record CourseRecord(
        UUID id,
        String title,
        String description,
        String inviteCode,
        UUID createdBy,
        UUID teacherId,
        Instant createdAt) {

    public static CourseRecord from(CourseEntity entity) {
        return new CourseRecord(
                entity.getId(),
                entity.getTitle(),
                entity.getDescription(),
                entity.getInviteCode(),
                entity.getCreatedBy(),
                entity.getTeacherId(),
                entity.getCreatedAt());
    }
}
