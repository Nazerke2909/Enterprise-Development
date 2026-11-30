package com.example.homework.domain;

public class SubmissionFileNotFound extends RuntimeException {
    public SubmissionFileNotFound() {
        super("submission file not found");
    }
}
