package com.example.homework.domain;

public class DuplicateUser extends RuntimeException {
    public DuplicateUser(String username) {
        super("username already taken: " + username);
    }
}
