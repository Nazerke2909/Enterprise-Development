package com.example.homework.domain;

public class InvalidCourseTeacher extends RuntimeException {
    public InvalidCourseTeacher() {
        super("course teacher must be an active user with the TEACHER role");
    }
}
