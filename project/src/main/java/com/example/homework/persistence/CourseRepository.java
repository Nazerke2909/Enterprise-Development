package com.example.homework.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface CourseRepository extends JpaRepository<CourseEntity, UUID> {

    Optional<CourseEntity> findByInviteCode(String inviteCode);

    boolean existsByInviteCode(String inviteCode);
}
