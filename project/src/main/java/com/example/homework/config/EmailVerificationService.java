package com.example.homework.config;

import com.example.homework.domain.InvalidVerificationCode;
import com.example.homework.domain.UserNotFound;
import com.example.homework.domain.VerificationAttemptsExceeded;
import com.example.homework.domain.VerificationCooldown;
import com.example.homework.domain.VerificationExpired;
import com.example.homework.persistence.AppUserEntity;
import com.example.homework.persistence.EmailVerificationEntity;
import com.example.homework.persistence.EmailVerificationRepository;
import com.example.homework.persistence.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.HexFormat;
import java.util.Locale;
import java.util.UUID;

@Service
public class EmailVerificationService {
    private static final Logger log = LoggerFactory.getLogger(EmailVerificationService.class);
    private static final int MAX_ATTEMPTS = 5;

    private final UserRepository users;
    private final EmailVerificationRepository verifications;
    private final ObjectProvider<JavaMailSender> mailSender;
    private final SecureRandom random = new SecureRandom();
    private final Duration ttl;
    private final Duration resendCooldown;
    private final String fromAddress;

    public EmailVerificationService(UserRepository users,
                                    EmailVerificationRepository verifications,
                                    ObjectProvider<JavaMailSender> mailSender,
                                    @Value("${app.email-verification.ttl:10m}") Duration ttl,
                                    @Value("${app.email-verification.resend-cooldown:60s}") Duration resendCooldown,
                                    @Value("${spring.mail.from:${spring.mail.username:}}") String fromAddress) {
        this.users = users;
        this.verifications = verifications;
        this.mailSender = mailSender;
        this.ttl = ttl;
        this.resendCooldown = resendCooldown;
        this.fromAddress = fromAddress;
    }

    @Transactional
    public void sendForNewStudent(AppUserEntity user) {
        String code = generateCode();
        Instant now = Instant.now();
        String codeHash = hash(code);
        EmailVerificationEntity verification = verifications.findByUserId(user.getId())
                .orElseGet(() -> new EmailVerificationEntity(
                        UUID.randomUUID(), user.getId(), codeHash, now.plus(ttl), now));
        if (verification.getId() != null && verifications.findByUserId(user.getId()).isPresent()) {
            verification.replaceCode(codeHash, now.plus(ttl), now);
        }
        verifications.saveAndFlush(verification);
        sendEmail(user.getUsername(), code);
    }

    @Transactional
    public void resend(String email) {
        AppUserEntity user = users.findByUsername(normalizeEmail(email))
                .orElseThrow(() -> new UserNotFound(email));
        if (user.isEmailVerified()) {
            throw new InvalidVerificationCode();
        }
        EmailVerificationEntity verification = verifications.findByUserId(user.getId())
                .orElseThrow(() -> new UserNotFound(email));
        if (Duration.between(verification.getLastSentAt(), Instant.now()).compareTo(resendCooldown) < 0) {
            throw new VerificationCooldown();
        }
        String code = generateCode();
        Instant now = Instant.now();
        verification.replaceCode(hash(code), now.plus(ttl), now);
        verifications.saveAndFlush(verification);
        sendEmail(email, code);
    }

    @Transactional
    public void verify(String email, String code) {
        AppUserEntity user = users.findByUsername(normalizeEmail(email))
                .orElseThrow(() -> new UserNotFound(email));
        if (user.isEmailVerified()) {
            return;
        }
        EmailVerificationEntity verification = verifications.findByUserId(user.getId())
                .orElseThrow(() -> new InvalidVerificationCode());
        if (verification.getAttempts() >= MAX_ATTEMPTS) {
            throw new VerificationAttemptsExceeded();
        }
        if (Instant.now().isAfter(verification.getExpiresAt())) {
            throw new VerificationExpired();
        }
        if (!MessageDigest.isEqual(
                verification.getCodeHash().getBytes(StandardCharsets.UTF_8),
                hash(code).getBytes(StandardCharsets.UTF_8))) {
            verification.incrementAttempts();
            verifications.save(verification);
            throw new InvalidVerificationCode();
        }
        user.verifyEmail();
        users.save(user);
        verifications.deleteByUserId(user.getId());
    }

    private String generateCode() {
        return String.format("%06d", random.nextInt(1_000_000));
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private String hash(String code) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(code.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 is not available", ex);
        }
    }

    private void sendEmail(String email, String code) {
        JavaMailSender sender = mailSender.getIfAvailable();
        if (sender == null) {
            log.warn("Mail sender is unavailable; verification email could not be sent to {}", email);
            return;
        }
        SimpleMailMessage message = new SimpleMailMessage();
        if (fromAddress != null && !fromAddress.isBlank()) {
            message.setFrom(fromAddress);
        }
        message.setTo(email);
        message.setSubject("Quanta verification code");
        message.setText("Your Quanta verification code is " + code
                + ". It expires in " + ttl.toMinutes() + " minutes.");
        try {
            sender.send(message);
            // Log only the destination - never the OTP code or SMTP credentials.
            log.info("Verification email sent to {}", email);
        } catch (MailException ex) {
            // Surface the SMTP failure reason without exposing any secret data.
            log.error("Failed to send verification email to {}: {}", email, ex.getMessage());
        }
    }
}
