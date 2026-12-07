package com.example.homework.config;

import com.example.homework.client.DownstreamEndpoint;
import com.example.homework.client.DownstreamProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

@Configuration
@EnableConfigurationProperties(DownstreamProperties.class)
public class DownstreamConfig {
    private static final Logger log = LoggerFactory.getLogger(DownstreamConfig.class);

    /**
     * The notifier endpoint. When {@code app.downstream.base-url} is not configured
     * a "closed" endpoint is returned and no HTTP call is ever made, so a
     * deployment never silently posts to a development address.
     */
    @Bean
    public DownstreamEndpoint downstreamEndpoint(RestClient.Builder builder, DownstreamProperties properties) {
        if (!properties.isConfigured()) {
            log.info("app.downstream.base-url is not set: downstream notifications are disabled");
            return DownstreamEndpoint.disabled(properties.timeout());
        }
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(properties.timeout());
        requestFactory.setReadTimeout(properties.timeout());
        RestClient restClient = builder
                .baseUrl(properties.baseUrl().toString())
                .requestFactory(requestFactory)
                .build();
        return new DownstreamEndpoint(properties.baseUrl(), properties.timeout(), restClient);
    }
}