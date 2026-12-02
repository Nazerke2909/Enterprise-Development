package com.example.homework.config;

import com.example.homework.client.DownstreamEndpoint;
import com.example.homework.client.DownstreamProperties;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

@Configuration
@EnableConfigurationProperties(DownstreamProperties.class)
public class DownstreamConfig {
    @Bean
    public DownstreamEndpoint downstreamEndpoint(RestClient.Builder builder, DownstreamProperties properties) {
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