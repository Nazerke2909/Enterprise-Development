package com.example.homework.domain;

public class DownstreamUnavailable extends RuntimeException {
    public DownstreamUnavailable(String message, Throwable cause) {
        super(message, cause);
    }
}
