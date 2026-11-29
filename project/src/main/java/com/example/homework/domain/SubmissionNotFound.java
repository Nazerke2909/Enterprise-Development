package com.example.homework.domain;

public class SubmissionNotFound extends RuntimeException {
    public SubmissionNotFound(String id) {
        super("submission not found: " + id);
    }
}
