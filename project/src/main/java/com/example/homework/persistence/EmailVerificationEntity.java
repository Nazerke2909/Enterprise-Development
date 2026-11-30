package com.example.homework.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "email_verification")
public class EmailVerificationEntity {

    @Id
    private UUID id;

    @Column(name = "user_id", nullable = false, unique = true)
    private UUID userId;

    @Column(name = "code_hash", nullable = false)
    private String codeHash;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(nullable = false)
    private int attempts;

    @Column(name = "last_sent_at", nullable = false)
    private Instant lastSentAt;

    @Column(name = "created_at", insertable = false, updatable = false)
    private Instant createdAt;

    protected EmailVerificationEntity() {
    }

    public EmailVerificationEntity(UUID id, UUID userId, String codeHash,
                                    Instant expiresAt, Instant lastSentAt) {
        this.id = id;
        this.userId = userId;
        this.codeHash = codeHash;
        this.expiresAt = expiresAt;
        this.attempts = 0;
        this.lastSentAt = lastSentAt;
    }

    public UUID getId() {
        return id;
    }

    public UUID getUserId() {
        return userId;
    }

    public String getCodeHash() {
        return codeHash;
    }

    public Instant getExpiresAt() {
        return expiresAt;
    }

    public int getAttempts() {
        return attempts;
    }

    public Instant getLastSentAt() {
        return lastSentAt;
    }

    public void replaceCode(String codeHash, Instant expiresAt, Instant lastSentAt) {
        this.codeHash = codeHash;
        this.expiresAt = expiresAt;
        this.attempts = 0;
        this.lastSentAt = lastSentAt;
    }

    public void incrementAttempts() {
        this.attempts++;
    }
}
