package com.example.homework.handler;

import com.example.homework.persistence.AppUserEntity;

import java.util.UUID;

public record CourseStudentResponse(UUID id, String username) {

    public static CourseStudentResponse from(AppUserEntity user) {
        return new CourseStudentResponse(user.getId(), user.getUsername());
    }
}
