package com.example.homework.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface EnrollmentRepository extends JpaRepository<EnrollmentEntity, UUID> {

    boolean existsByCourseIdAndStudentId(UUID courseId, UUID studentId);

    Optional<EnrollmentEntity> findByCourseIdAndStudentId(UUID courseId, UUID studentId);

    List<EnrollmentEntity> findAllByStudentId(UUID studentId);

    List<EnrollmentEntity> findAllByCourseId(UUID courseId);
}
