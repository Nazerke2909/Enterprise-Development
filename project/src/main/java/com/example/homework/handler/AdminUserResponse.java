package com.example.homework.handler;

import com.example.homework.persistence.AppUserEntity;

import java.time.Instant;
import java.util.UUID;

/** A user row as seen by an administrator. Never exposes the password hash. */
public record AdminUserResponse(
        UUID id,
        String username,
        String role,
        boolean blocked,
        Instant createdAt) {

    public static AdminUserResponse from(AppUserEntity user) {
        return new AdminUserResponse(
                user.getId(),
                user.getUsername(),
                user.getRole().name(),
                user.isBlocked(),
                user.getCreatedAt());
    }
}
