package com.example.homework.client;

import com.example.homework.domain.AssignmentId;
import com.example.homework.domain.AssignmentStatus;
import org.junit.jupiter.api.Test;

import java.time.Duration;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class DownstreamEndpointDisabledTest {

    @Test
    void propertiesWithoutBaseUrlAreNotConfigured() {
        DownstreamProperties properties = new DownstreamProperties(null, Duration.ofSeconds(2));

        assertFalse(properties.isConfigured());
        assertEquals(Duration.ofSeconds(2), properties.timeout());
    }

    @Test
    void timeoutDefaultsWhenMissing() {
        assertEquals(Duration.ofSeconds(2), new DownstreamProperties(null, null).timeout());
    }

    @Test
    void disabledEndpointIsANoOp() {
        DownstreamEndpoint endpoint = DownstreamEndpoint.disabled(Duration.ofSeconds(2));

        assertFalse(endpoint.isEnabled());
        assertNull(endpoint.baseUrl());
        assertEquals(Duration.ofSeconds(2), endpoint.timeout());
        assertDoesNotThrow(() -> endpoint.notifyStatusChanged(
                AssignmentId.newId(), AssignmentStatus.APPROVED));
    }

    @Test
    void blankBaseUrlIsNotConfigured() {
        assertFalse(new DownstreamProperties(java.net.URI.create(""), Duration.ofSeconds(1)).isConfigured());
        assertTrue(new DownstreamProperties(
                java.net.URI.create("https://hooks.example.com"), Duration.ofSeconds(1)).isConfigured());
    }
}
