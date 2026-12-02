package com.example.homework.config;

import com.example.homework.domain.AssignmentId;
import com.example.homework.domain.AssignmentStatus;
import com.example.homework.domain.DuplicateAssignment;
import com.example.homework.domain.ForbiddenTransition;
import com.example.homework.persistence.AssignmentRepository;
import com.example.homework.persistence.AssignmentRecord;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpServer;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceException;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.transaction.support.TransactionTemplate;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

@SpringBootTest
@ActiveProfiles("test")
@Import(PostgresTestConfig.class)
class AssignmentTransactionTest {
    private static final AtomicInteger downstreamRequests = new AtomicInteger();
    private static final AtomicInteger downstreamResponseStatus = new AtomicInteger(204);
    private static final AtomicReference<String> downstreamRequestMethod = new AtomicReference<>();
    private static final AtomicReference<String> downstreamRequestBody = new AtomicReference<>();
    private static final ObjectMapper objectMapper = new ObjectMapper();
    private static volatile HttpServer downstreamServer;

    @Autowired
    AssignmentService service;

    @Autowired
    AssignmentRepository assignments;

    @Autowired
    EntityManager entityManager;

    @Autowired
    TransactionTemplate transactions;

    @DynamicPropertySource
    static void downstreamProperties(DynamicPropertyRegistry registry) {
        registry.add("app.downstream.base-url", AssignmentTransactionTest::downstreamBaseUrl);
    }

    @AfterAll
    static void stopDownstreamServer() {
        if (downstreamServer != null) {
            downstreamServer.stop(0);
        }
    }

    @BeforeEach
    void cleanDatabase() {
        assignments.deleteAll();
        resetDownstreamRequests();
        downstreamResponseStatus.set(204);
    }

    @Test
    void secondStatementRollsBack() {
        assertThrows(DuplicateAssignment.class, () -> service.insertTwice("HW-1042"));
        assertEquals(0, assignments.countByBusinessKey("HW-1042"));
    }

    @Test
    void secondRequestKeepsTheFirst() {
        service.register(AssignmentId.newId(), "HW-1042", "Essay");
        assertThrows(DuplicateAssignment.class,
                () -> service.register(AssignmentId.newId(), "HW-1042", "Essay again"));
        assertEquals(1, assignments.countByBusinessKey("HW-1042"));
    }

    @Test
    void statusIsStoredAndReadBack() {
        service.register(AssignmentId.newId(), "HW-7", "Lab report");
        assertEquals(AssignmentStatus.ASSIGNED, service.find("HW-7").status());
    }

    @Test
    void statusChangeIsPersisted() {
        service.register(AssignmentId.newId(), "HW-8", "Essay");
        service.move("HW-8", AssignmentStatus.SUBMITTED);
        assertEquals(AssignmentStatus.SUBMITTED, service.find("HW-8").status());
    }

    @Test
    @WithMockUser(roles = "TEACHER")
    void approvingSendsExactlyOnePostAfterCommitAndPersistsApprovedStatus() throws Exception {
        UUID assignmentId = prepareCheckedAssignment("HW-APPROVE-POST");

        AssignmentRecord approved = service.approve(assignmentId, "teacher");

        assertEquals(AssignmentStatus.APPROVED, approved.status());
        assertEquals(AssignmentStatus.APPROVED, service.findById(assignmentId).status());
        assertApprovedNotificationWasSentOnce(assignmentId);
    }

    @Test
    @WithMockUser(roles = "TEACHER")
    void downstream503DoesNotUndoApproval() throws Exception {
        UUID assignmentId = prepareCheckedAssignment("HW-APPROVE-503");
        downstreamResponseStatus.set(503);

        AssignmentRecord approved = service.approve(assignmentId, "teacher");

        assertEquals(AssignmentStatus.APPROVED, approved.status());
        assertEquals(AssignmentStatus.APPROVED, service.findById(assignmentId).status());
        assertApprovedNotificationWasSentOnce(assignmentId);
    }

    @Test
    @WithMockUser(roles = "TEACHER")
    void downstream422DoesNotUndoApproval() throws Exception {
        UUID assignmentId = prepareCheckedAssignment("HW-APPROVE-422");
        downstreamResponseStatus.set(422);

        AssignmentRecord approved = service.approve(assignmentId, "teacher");

        assertEquals(AssignmentStatus.APPROVED, approved.status());
        assertEquals(AssignmentStatus.APPROVED, service.findById(assignmentId).status());
        assertApprovedNotificationWasSentOnce(assignmentId);
    }

    @Test
    @WithMockUser(roles = "TEACHER")
    void forbiddenApprovalDoesNotNotifyOrChangeStatus() {
        AssignmentRecord assignment = service.register(AssignmentId.newId(), "HW-APPROVE-FORBIDDEN", "Essay");

        assertThrows(ForbiddenTransition.class, () -> service.approve(assignment.id(), "teacher"));

        assertEquals(AssignmentStatus.ASSIGNED, service.findById(assignment.id()).status());
        assertEquals(0, downstreamRequests.get());
    }

    @Test
    void blankBusinessKeyIsRejectedBeforeTheDatabase() {
        assertThrows(IllegalStateException.class,
                () -> service.register(AssignmentId.newId(), " ", "Essay"));
    }

    @Test
    void databaseRefusesUnknownStatus() {
        assertThrows(PersistenceException.class, () ->
                transactions.executeWithoutResult(tx ->
                        entityManager.createNativeQuery(
                                        "INSERT INTO assignment (id, business_key, status, title) VALUES (?1, ?2, ?3, ?4)")
                                .setParameter(1, UUID.randomUUID())
                                .setParameter(2, "HW-9")
                                .setParameter(3, "ARCHIVED")
                                .setParameter(4, "x")
                                .executeUpdate()));
    }

    private UUID prepareCheckedAssignment(String businessKey) {
        AssignmentRecord assignment = service.register(AssignmentId.newId(), businessKey, "Essay");
        service.move(businessKey, AssignmentStatus.SUBMITTED);
        service.move(businessKey, AssignmentStatus.CHECKED);
        resetDownstreamRequests();
        return assignment.id();
    }

    private void assertApprovedNotificationWasSentOnce(UUID assignmentId) throws Exception {
        assertEquals(1, downstreamRequests.get());
        assertEquals("POST", downstreamRequestMethod.get());
        JsonNode request = objectMapper.readTree(downstreamRequestBody.get());
        assertEquals(assignmentId.toString(), request.path("assignmentId").asText());
        assertEquals(AssignmentStatus.APPROVED.name(), request.path("status").asText());
    }

    private static void resetDownstreamRequests() {
        downstreamRequests.set(0);
        downstreamRequestMethod.set(null);
        downstreamRequestBody.set(null);
    }

    private static String downstreamBaseUrl() {
        if (downstreamServer == null) {
            synchronized (AssignmentTransactionTest.class) {
                if (downstreamServer == null) {
                    try {
                        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
                        server.createContext("/notifications", exchange -> {
                            downstreamRequests.incrementAndGet();
                            downstreamRequestMethod.set(exchange.getRequestMethod());
                            downstreamRequestBody.set(new String(
                                    exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
                            try {
                                exchange.sendResponseHeaders(downstreamResponseStatus.get(), -1);
                            } finally {
                                exchange.close();
                            }
                        });
                        server.start();
                        downstreamServer = server;
                    } catch (IOException ex) {
                        throw new IllegalStateException("Could not start downstream test server", ex);
                    }
                }
            }
        }
        return "http://127.0.0.1:" + downstreamServer.getAddress().getPort();
    }
}