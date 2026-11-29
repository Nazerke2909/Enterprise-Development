package com.example.homework.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "enrollment")
public class EnrollmentEntity {

    @Id
    private UUID id;

    @Column(name = "course_id", nullable = false)
    private UUID courseId;

    @Column(name = "student_id", nullable = false)
    private UUID studentId;

    @Column(name = "enrolled_at", insertable = false, updatable = false)
    private Instant enrolledAt;

    protected EnrollmentEntity() {
    }

    public EnrollmentEntity(UUID id, UUID courseId, UUID studentId) {
        this.id = id;
        this.courseId = courseId;
        this.studentId = studentId;
    }

    public UUID getId() {
        return id;
    }

    public UUID getCourseId() {
        return courseId;
    }

    public UUID getStudentId() {
        return studentId;
    }

    public Instant getEnrolledAt() {
        return enrolledAt;
    }
}
