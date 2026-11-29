package com.example.homework.domain;

public class InvalidInviteCode extends RuntimeException {
    public InvalidInviteCode(String code) {
        super("invalid invite code: " + code);
    }
}
