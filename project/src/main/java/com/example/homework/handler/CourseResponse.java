package com.example.homework.handler;

import com.example.homework.persistence.CourseRecord;

import java.time.Instant;
import java.util.UUID;

public record CourseResponse(
        UUID id,
        String title,
        String description,
        String inviteCode,
        UUID createdBy,
        UUID teacherId,
        Instant createdAt,
        boolean enrolled) {

    public static CourseResponse from(CourseRecord record, boolean enrolled) {
        return new CourseResponse(
                record.id(),
                record.title(),
                record.description(),
                record.inviteCode(),
                record.createdBy(),
                record.teacherId(),
                record.createdAt(),
                enrolled);
    }
}
