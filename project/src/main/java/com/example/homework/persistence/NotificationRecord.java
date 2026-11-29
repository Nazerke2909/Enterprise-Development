package com.example.homework.persistence;

import java.time.Instant;
import java.util.UUID;

public record NotificationRecord(
        UUID id,
        String message,
        boolean read,
        Instant createdAt) {

    public static NotificationRecord from(NotificationEntity entity) {
        return new NotificationRecord(
                entity.getId(),
                entity.getMessage(),
                entity.isRead(),
                entity.getCreatedAt());
    }
}
