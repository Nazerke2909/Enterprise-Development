package com.example.homework.domain;

public class InvalidVerificationCode extends RuntimeException {
    public InvalidVerificationCode() {
        super("verification code is invalid");
    }
}
