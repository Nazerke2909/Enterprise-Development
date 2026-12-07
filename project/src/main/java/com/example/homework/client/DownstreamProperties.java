package com.example.homework.client;

import org.springframework.boot.context.properties.ConfigurationProperties;
import java.net.URI;
import java.time.Duration;

/**
 * Downstream notification service settings.
 *
 * <p>{@code baseUrl} is optional on purpose: when it is missing or blank the
 * application runs without a downstream notifier instead of calling a
 * hard-coded development address. {@code timeout} still has a default so the
 * remaining configuration stays valid.
 */
@ConfigurationProperties(prefix = "app.downstream")
public record DownstreamProperties(URI baseUrl, Duration timeout) {

    public DownstreamProperties {
        if (timeout == null) {
            timeout = Duration.ofSeconds(2);
        }
    }

    public boolean isConfigured() {
        return baseUrl != null && !baseUrl.toString().isBlank();
    }
}