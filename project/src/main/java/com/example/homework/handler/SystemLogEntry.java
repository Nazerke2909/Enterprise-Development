package com.example.homework.handler;

import java.time.Instant;

/** A single captured log event surfaced to administrators. */
public record SystemLogEntry(
        Instant timestamp,
        String level,
        String logger,
        String message) {
}
