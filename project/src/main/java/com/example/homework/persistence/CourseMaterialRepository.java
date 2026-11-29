package com.example.homework.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface CourseMaterialRepository extends JpaRepository<CourseMaterialEntity, UUID> {

    List<CourseMaterialEntity> findAllByCourseIdOrderByUploadedAtDesc(UUID courseId);
}
