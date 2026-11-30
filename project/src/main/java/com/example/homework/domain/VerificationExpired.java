package com.example.homework.domain;

public class VerificationExpired extends RuntimeException {
    public VerificationExpired() {
        super("verification code has expired");
    }
}
