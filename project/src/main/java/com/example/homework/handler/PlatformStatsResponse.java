package com.example.homework.handler;

import java.util.Map;

/** High-level, non-sensitive counts about the platform. */
public record PlatformStatsResponse(
        long totalUsers,
        long students,
        long teachers,
        long admins,
        long blockedUsers,
        long totalCourses,
        long totalAssignments,
        long totalEnrollments,
        long totalSubmissions,
        long totalNotifications) {

    public PlatformStatsResponse(Map<String, Long> counts) {
        this(
                counts.getOrDefault("totalUsers", 0L),
                counts.getOrDefault("students", 0L),
                counts.getOrDefault("teachers", 0L),
                counts.getOrDefault("admins", 0L),
                counts.getOrDefault("blockedUsers", 0L),
                counts.getOrDefault("totalCourses", 0L),
                counts.getOrDefault("totalAssignments", 0L),
                counts.getOrDefault("totalEnrollments", 0L),
                counts.getOrDefault("totalSubmissions", 0L),
                counts.getOrDefault("totalNotifications", 0L));
    }
}
