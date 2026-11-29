package com.example.homework.domain;

public class CourseNotFound extends RuntimeException {
    public CourseNotFound(String id) {
        super("course not found: " + id);
    }
}
