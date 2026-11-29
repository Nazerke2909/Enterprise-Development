package com.example.homework.handler;

import com.example.homework.config.NotificationService;
import com.example.homework.persistence.NotificationRecord;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/notifications")
public class NotificationController {

    private final NotificationService service;

    public NotificationController(NotificationService service) {
        this.service = service;
    }

    @Operation(summary = "List the caller's notifications (newest first)")
    @GetMapping
    public List<NotificationResponse> inbox(Authentication authentication) {
        return service.inbox(authentication.getName()).stream()
                .map(NotificationResponse::from)
                .toList();
    }

    @Operation(summary = "Mark all of the caller's notifications as read")
    @PostMapping("/read")
    public ResponseEntity<Void> markRead(Authentication authentication) {
        service.markAllRead(authentication.getName());
        return ResponseEntity.noContent().build();
    }

    public record NotificationResponse(UUID id, String message, boolean read, Instant createdAt) {
        static NotificationResponse from(NotificationRecord record) {
            return new NotificationResponse(
                    record.id(), record.message(), record.read(), record.createdAt());
        }
    }
}
