package com.example.homework.persistence;

import java.time.Instant;
import java.util.UUID;

public record CourseMaterialRecord(
        UUID id,
        UUID courseId,
        String fileName,
        String contentType,
        Long sizeBytes,
        UUID uploadedBy,
        Instant uploadedAt) {

    public static CourseMaterialRecord from(CourseMaterialEntity entity) {
        return new CourseMaterialRecord(
                entity.getId(),
                entity.getCourseId(),
                entity.getFileName(),
                entity.getContentType(),
                entity.getSizeBytes(),
                entity.getUploadedBy(),
                entity.getUploadedAt());
    }
}
