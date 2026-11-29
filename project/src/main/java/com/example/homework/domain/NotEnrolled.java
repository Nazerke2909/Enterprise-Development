package com.example.homework.domain;

public class NotEnrolled extends RuntimeException {
    public NotEnrolled() {
        super("student is not enrolled in the course of this assignment");
    }
}
