package com.example.homework.domain;

public class CannotModifySelf extends RuntimeException {
    public CannotModifySelf(String action) {
        super("an admin cannot " + action + " their own account");
    }
}
