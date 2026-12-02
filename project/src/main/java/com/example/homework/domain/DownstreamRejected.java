package com.example.homework.domain;

public class DownstreamRejected extends RuntimeException {
    public DownstreamRejected(String message, Throwable cause) {
        super(message, cause);
    }
}
