package com.example.homework.config;

import com.example.homework.persistence.NotificationEntity;
import com.example.homework.persistence.NotificationRecord;
import com.example.homework.persistence.NotificationRepository;
import com.example.homework.persistence.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class NotificationService {

    private final NotificationRepository notifications;
    private final UserRepository users;

    public NotificationService(NotificationRepository notifications, UserRepository users) {
        this.notifications = notifications;
        this.users = users;
    }

    /** Send a notification to a user identified by username (best-effort). */
    @Transactional
    public void notifyUser(String username, String message) {
        if (username == null || username.isBlank()) {
            return;
        }
        users.findByUsername(username)
                .ifPresent(u -> notifications.save(
                        new NotificationEntity(UUID.randomUUID(), u.getId(), message)));
    }

    @Transactional(readOnly = true)
    public List<NotificationRecord> inbox(String username) {
        return users.findByUsername(username)
                .map(u -> notifications.findAllByUserIdOrderByCreatedAtDesc(u.getId()).stream()
                        .map(NotificationRecord::from)
                        .toList())
                .orElse(List.of());
    }

    @Transactional
    public void markAllRead(String username) {
        users.findByUsername(username).ifPresent(u -> {
            List<NotificationEntity> unread =
                    notifications.findAllByUserIdAndReadFalseOrderByCreatedAtDesc(u.getId());
            unread.forEach(NotificationEntity::markRead);
            notifications.saveAll(unread);
        });
    }
}
