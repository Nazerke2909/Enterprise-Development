package com.example.homework.client;

import com.example.homework.domain.AssignmentId;
import com.example.homework.domain.AssignmentStatus;
import com.example.homework.domain.DownstreamRejected;
import com.example.homework.domain.DownstreamUnavailable;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import java.net.URI;
import java.time.Duration;
import java.util.Map;

public class DownstreamEndpoint {
    private final URI baseUrl;
    private final Duration timeout;
    private final RestClient restClient;

    public DownstreamEndpoint(URI baseUrl, Duration timeout, RestClient restClient) {
        this.baseUrl = baseUrl;
        this.timeout = timeout;
        this.restClient = restClient;
    }

    /** An endpoint that has no destination: every notification is a no-op. */
    public static DownstreamEndpoint disabled(Duration timeout) {
        return new DownstreamEndpoint(null, timeout, null);
    }

    public boolean isEnabled() {
        return restClient != null && baseUrl != null;
    }

    public URI baseUrl() {
        return baseUrl;
    }

    public Duration timeout() {
        return timeout;
    }

    public void notifyStatusChanged(AssignmentId id, AssignmentStatus status) {
        if (!isEnabled()) {
            return;
        }
        try {
            restClient.post()
                    .uri("/notifications")
                    .body(Map.of("assignmentId", id.value(), "status", status.name()))
                    .retrieve()
                    .toBodilessEntity();
        } catch (RestClientResponseException ex) {
            int statusCode = ex.getStatusCode().value();
            if (statusCode == 429 || statusCode >= 500) {
                throw new DownstreamUnavailable("downstream unavailable", ex);
            }
            throw new DownstreamRejected("downstream rejected the request", ex);
        } catch (ResourceAccessException ex) {
            throw new DownstreamUnavailable("downstream unavailable", ex);
        }
    }
}
