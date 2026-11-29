package com.example.homework.handler;

import com.example.homework.persistence.CourseMaterialRecord;

import java.time.Instant;
import java.util.UUID;

public record CourseMaterialResponse(
        UUID id,
        UUID courseId,
        String fileName,
        String contentType,
        Long sizeBytes,
        UUID uploadedBy,
        Instant uploadedAt) {

    public static CourseMaterialResponse from(CourseMaterialRecord record) {
        return new CourseMaterialResponse(
                record.id(),
                record.courseId(),
                record.fileName(),
                record.contentType(),
                record.sizeBytes(),
                record.uploadedBy(),
                record.uploadedAt());
    }
}
