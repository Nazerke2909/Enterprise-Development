package com.example.homework.config;

import com.example.homework.client.DownstreamEndpoint;
import com.example.homework.domain.AssignmentId;
import com.example.homework.domain.AssignmentStatus;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.transaction.support.TransactionSynchronizationUtils;
import org.springframework.web.client.RestClient;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.URI;
import java.time.Duration;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;

class DownstreamAssignmentNotifierTest {
    private HttpServer server;
    private AtomicInteger requests;

    @AfterEach
    void stopServer() {
        if (server != null) {
            server.stop(0);
        }
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.clearSynchronization();
        }
        TransactionSynchronizationManager.setActualTransactionActive(false);
    }

    @Test
    void sendsAfterCommitAndKeepsTheCommittedActionWhenDownstreamIsUnavailable() throws IOException {
        DownstreamAssignmentNotifier notifier = notifierRespondingWith(503);

        TransactionSynchronizationManager.setActualTransactionActive(true);
        TransactionSynchronizationManager.initSynchronization();
        notifier.statusChanged(new AssignmentId("assignment-1"), AssignmentStatus.APPROVED);

        assertEquals(0, requests.get());
        assertDoesNotThrow(TransactionSynchronizationUtils::triggerAfterCommit);
        assertEquals(1, requests.get());
    }

    @Test
    void doesNotNotifyWhenTransactionRollsBack() throws IOException {
        DownstreamAssignmentNotifier notifier = notifierRespondingWith(503);

        TransactionSynchronizationManager.setActualTransactionActive(true);
        TransactionSynchronizationManager.initSynchronization();
        notifier.statusChanged(new AssignmentId("assignment-1"), AssignmentStatus.APPROVED);

        TransactionSynchronizationUtils.triggerAfterCompletion(TransactionSynchronization.STATUS_ROLLED_BACK);
        assertEquals(0, requests.get());
    }

    @Test
    void doesNotSendInsideTransactionWhenSynchronizationIsUnavailable() throws IOException {
        DownstreamAssignmentNotifier notifier = notifierRespondingWith(503);

        TransactionSynchronizationManager.setActualTransactionActive(true);
        notifier.statusChanged(new AssignmentId("assignment-1"), AssignmentStatus.APPROVED);

        assertEquals(0, requests.get());
    }

    private DownstreamAssignmentNotifier notifierRespondingWith(int responseStatus) throws IOException {
        requests = new AtomicInteger();
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/notifications", exchange -> {
            requests.incrementAndGet();
            exchange.sendResponseHeaders(responseStatus, -1);
            exchange.close();
        });
        server.start();

        URI baseUrl = URI.create("http://127.0.0.1:" + server.getAddress().getPort());
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(Duration.ofSeconds(2));
        requestFactory.setReadTimeout(Duration.ofSeconds(2));
        RestClient restClient = RestClient.builder()
                .baseUrl(baseUrl.toString())
                .requestFactory(requestFactory)
                .build();
        return new DownstreamAssignmentNotifier(
                new DownstreamEndpoint(baseUrl, Duration.ofSeconds(2), restClient));
    }
}
