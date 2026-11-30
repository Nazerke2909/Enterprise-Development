package com.example.homework.domain;

public class VerificationCooldown extends RuntimeException {
    public VerificationCooldown() {
        super("verification code was sent recently");
    }
}
