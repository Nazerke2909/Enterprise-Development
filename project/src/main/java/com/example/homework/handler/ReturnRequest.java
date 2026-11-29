package com.example.homework.handler;

import jakarta.validation.constraints.Size;

/**
 * Optional comment attached when a teacher returns a submission for revision.
 */
public record ReturnRequest(
        @Size(max = 4000, message = "size must be between 0 and 4000")
        String comment) {
}
