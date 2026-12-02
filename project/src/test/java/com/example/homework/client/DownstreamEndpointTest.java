package com.example.homework.client;

import com.example.homework.domain.AssignmentId;
import com.example.homework.domain.AssignmentStatus;
import com.example.homework.domain.DownstreamRejected;
import com.example.homework.domain.DownstreamUnavailable;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class DownstreamEndpointTest {
    private HttpServer server;

    @AfterEach
    void stopServer() {
        if (server != null) {
            server.stop(0);
        }
    }

    @Test
    void postsAssignmentStatusToNotifications() throws IOException {
        AtomicInteger requests = new AtomicInteger();
        AtomicReference<String> requestBody = new AtomicReference<>();
        startServer(exchange -> {
            requests.incrementAndGet();
            requestBody.set(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
            respond(exchange, 204);
        });

        endpoint(Duration.ofSeconds(2)).notifyStatusChanged(
                new AssignmentId("assignment-1"), AssignmentStatus.APPROVED);

        assertEquals(1, requests.get());
        assertEquals("POST", lastMethod);
        assertEquals("/notifications", lastPath);
        assertTrue(requestBody.get().contains("\"assignmentId\":\"assignment-1\""));
        assertTrue(requestBody.get().contains("\"status\":\"APPROVED\""));
    }

    @ParameterizedTest
    @ValueSource(ints = {429, 500, 503})
    void mapsRateLimitAndServerErrorsToUnavailable(int status) throws IOException {
        AtomicInteger requests = new AtomicInteger();
        startServer(exchange -> {
            requests.incrementAndGet();
            respond(exchange, status);
        });

        assertThrows(DownstreamUnavailable.class, () -> endpoint(Duration.ofSeconds(2))
                .notifyStatusChanged(new AssignmentId("assignment-1"), AssignmentStatus.APPROVED));
        assertEquals(1, requests.get());
    }

    @Test
    void mapsOtherClientErrorsToRejected() throws IOException {
        AtomicInteger requests = new AtomicInteger();
        startServer(exchange -> {
            requests.incrementAndGet();
            respond(exchange, 400);
        });

        assertThrows(DownstreamRejected.class, () -> endpoint(Duration.ofSeconds(2))
                .notifyStatusChanged(new AssignmentId("assignment-1"), AssignmentStatus.APPROVED));
        assertEquals(1, requests.get());
    }

    @Test
    void mapsSocketReadTimeoutToUnavailable() throws IOException {
        startServer(exchange -> {
            try {
                Thread.sleep(1000);
                respond(exchange, 204);
            } catch (InterruptedException ex) {
                Thread.currentThread().interrupt();
                exchange.close();
            } catch (IOException ex) {
                exchange.close();
            }
        });

        assertThrows(DownstreamUnavailable.class, () -> endpoint(Duration.ofMillis(200))
                .notifyStatusChanged(new AssignmentId("assignment-1"), AssignmentStatus.APPROVED));
    }

    private void startServer(HttpHandler handler) throws IOException {
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/", exchange -> {
            lastMethod = exchange.getRequestMethod();
            lastPath = exchange.getRequestURI().getPath();
            handler.handle(exchange);
        });
        server.start();
    }

    private String lastMethod;
    private String lastPath;

    private DownstreamEndpoint endpoint(Duration timeout) {
        URI baseUrl = URI.create("http://127.0.0.1:" + server.getAddress().getPort());
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(timeout);
        requestFactory.setReadTimeout(timeout);
        RestClient restClient = RestClient.builder()
                .baseUrl(baseUrl.toString())
                .requestFactory(requestFactory)
                .build();
        return new DownstreamEndpoint(baseUrl, timeout, restClient);
    }

    private static void respond(HttpExchange exchange, int status) throws IOException {
        exchange.sendResponseHeaders(status, -1);
        exchange.close();
    }
}
