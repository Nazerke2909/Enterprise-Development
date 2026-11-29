package com.example.homework.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface SubmissionRepository extends JpaRepository<SubmissionEntity, UUID> {

    List<SubmissionEntity> findAllByAssignmentIdAndStudentIdOrderBySubmittedAtDesc(
            UUID assignmentId, UUID studentId);

    List<SubmissionEntity> findAllByAssignmentIdOrderBySubmittedAtDesc(UUID assignmentId);

    long countByAssignmentIdAndStudentId(UUID assignmentId, UUID studentId);
}
