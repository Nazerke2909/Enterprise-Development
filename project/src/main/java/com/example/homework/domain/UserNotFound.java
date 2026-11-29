package com.example.homework.domain;

public class UserNotFound extends RuntimeException {
    public UserNotFound(String username) {
        super("user not found: " + username);
    }
}
