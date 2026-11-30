package com.example.homework.domain;

public class TeacherAssignedToCourses extends RuntimeException {
    public TeacherAssignedToCourses() {
        super("teacher role cannot be removed while the user is assigned to courses");
    }
}
