package com.example.homework.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

/**
 * Builds absolute, publicly reachable URLs for links that leave the system
 * (e-mail notifications).
 *
 * <p>When {@code app.frontend-base-url} is configured, that value is used, which
 * is the reliable option behind a proxy with a custom domain. Otherwise the URL
 * is derived from the current request (and from {@code X-Forwarded-*} headers).
 */
@Component
public class PublicUrlBuilder {

    private final String configuredBaseUrl;

    public PublicUrlBuilder(@Value("${app.frontend-base-url:}") String configuredBaseUrl) {
        this.configuredBaseUrl = configuredBaseUrl == null ? "" : configuredBaseUrl.trim();
    }

    /**
     * Absolute URL of an API resource such as
     * {@code /api/v1/courses/{id}/materials/{materialId}/file}.
     * Returns the path unchanged when no absolute base can be determined
     * (for example when called outside an HTTP request).
     */
    public String absolute(String path) {
        if (!configuredBaseUrl.isEmpty()) {
            String base = configuredBaseUrl.endsWith("/")
                    ? configuredBaseUrl.substring(0, configuredBaseUrl.length() - 1)
                    : configuredBaseUrl;
            return base + path;
        }
        try {
            return ServletUriComponentsBuilder.fromCurrentContextPath()
                    .path(path)
                    .build()
                    .toUriString();
        } catch (IllegalStateException noRequest) {
            return path;
        }
    }
}
