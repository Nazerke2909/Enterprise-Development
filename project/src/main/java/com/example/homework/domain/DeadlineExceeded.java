package com.example.homework.domain;

/** Raised when a student tries to submit or edit after the deadline, or is not enrolled. */
public class DeadlineExceeded extends RuntimeException {
    public DeadlineExceeded(String message) {
        super(message);
    }
}
