package com.example.homework.persistence;

import com.example.homework.domain.AssignmentStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "assignment")
public class AssignmentEntity {

    @Id
    private UUID id;

    @Column(name = "business_key", nullable = false, unique = true, columnDefinition = "text")
    private String businessKey;

    @Convert(converter = AssignmentStatusConverter.class)
    @Column(nullable = false, columnDefinition = "text")
    private AssignmentStatus status;

    @Column(nullable = false, columnDefinition = "text")
    private String title;

    @Column(columnDefinition = "text")
    private String description;

        @Column(name = "created_by")
    private UUID createdBy;

    @Column(name = "course_id")
    private UUID courseId;

        @Column(name = "deadline")
    private Instant deadline;

    @Column(name = "max_points")
    private Integer maxPoints;

    @Column(name = "created_at", insertable = false, updatable = false)
    private Instant createdAt;

    protected AssignmentEntity() {
    }

    public AssignmentEntity(UUID id, String businessKey, AssignmentStatus status, String title) {
        this(id, businessKey, status, title, null);
    }

    public AssignmentEntity(UUID id, String businessKey, AssignmentStatus status, String title, UUID createdBy) {
        this(id, businessKey, status, title, createdBy, null, null);
    }

        public AssignmentEntity(UUID id, String businessKey, AssignmentStatus status, String title,
                            UUID createdBy, UUID courseId, Instant deadline) {
        this(id, businessKey, status, title, createdBy, courseId, deadline, null);
    }

    public AssignmentEntity(UUID id, String businessKey, AssignmentStatus status, String title,
                            UUID createdBy, UUID courseId, Instant deadline, Integer maxPoints) {
        this(id, businessKey, status, title, createdBy, courseId, deadline, maxPoints, null);
    }

    public AssignmentEntity(UUID id, String businessKey, AssignmentStatus status, String title,
                            UUID createdBy, UUID courseId, Instant deadline, Integer maxPoints,
                            String description) {
        this.id = id;
        this.businessKey = businessKey;
        this.status = status;
        this.title = title;
        this.description = description;
        this.createdBy = createdBy;
        this.courseId = courseId;
        this.deadline = deadline;
        this.maxPoints = maxPoints;
    }

    public UUID getId() {
        return id;
    }

    public String getBusinessKey() {
        return businessKey;
    }

    public AssignmentStatus getStatus() {
        return status;
    }

    public void changeStatus(AssignmentStatus status) {
        this.status = status;
    }

        public String getTitle() {
        return title;
    }

    public void changeTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void changeDescription(String description) {
        this.description = description;
    }

        public UUID getCreatedBy() {
        return createdBy;
    }

    public UUID getCourseId() {
        return courseId;
    }

        public Instant getDeadline() {
        return deadline;
    }

    public void changeDeadline(Instant deadline) {
        this.deadline = deadline;
    }

    public Integer getMaxPoints() {
        return maxPoints;
    }

    public void changeMaxPoints(Integer maxPoints) {
        this.maxPoints = maxPoints;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
