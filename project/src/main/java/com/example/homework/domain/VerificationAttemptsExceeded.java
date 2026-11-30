package com.example.homework.domain;

public class VerificationAttemptsExceeded extends RuntimeException {
    public VerificationAttemptsExceeded() {
        super("too many verification attempts");
    }
}
