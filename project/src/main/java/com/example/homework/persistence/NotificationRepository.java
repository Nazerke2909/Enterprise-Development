package com.example.homework.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface NotificationRepository extends JpaRepository<NotificationEntity, UUID> {

    List<NotificationEntity> findAllByUserIdOrderByCreatedAtDesc(UUID userId);

    List<NotificationEntity> findAllByUserIdAndReadFalseOrderByCreatedAtDesc(UUID userId);
}
