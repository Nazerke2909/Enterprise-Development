package com.example.homework.handler;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.UUID;

public record AssignCourseTeacherRequest(
        @Schema(description = "Teacher user ID, or null to unassign")
        UUID teacherId) {
}
