package com.example.homework.persistence;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface SubmissionFeedbackRepository extends JpaRepository<SubmissionFeedbackEntity, UUID> {
}
