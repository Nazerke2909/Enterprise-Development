package com.example.homework.domain;

public class AlreadyEnrolled extends RuntimeException {
    public AlreadyEnrolled() {
        super("student is already enrolled in this course");
    }
}
