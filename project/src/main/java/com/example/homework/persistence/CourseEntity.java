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
@Table(name = "course")
public class CourseEntity {

    @Id
    private UUID id;

    @Column(nullable = false, columnDefinition = "text")
    private String title;

    @Column(columnDefinition = "text")
    private String description;

    @Column(name = "invite_code", nullable = false, unique = true, columnDefinition = "text")
    private String inviteCode;

    @Column(name = "created_by")
    private UUID createdBy;

    @Column(name = "teacher_id")
    private UUID teacherId;

    @Column(name = "created_at", insertable = false, updatable = false)
    private Instant createdAt;

    protected CourseEntity() {
    }

    public CourseEntity(UUID id, String title, String description, String inviteCode, UUID createdBy) {
        this(id, title, description, inviteCode, createdBy, null);
    }

    public CourseEntity(UUID id, String title, String description, String inviteCode,
                        UUID createdBy, UUID teacherId) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.inviteCode = inviteCode;
        this.createdBy = createdBy;
        this.teacherId = teacherId;
    }

    public UUID getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public void changeTitle(String title) {
        this.title = title;
    }

    public void changeDescription(String description) {
        this.description = description;
    }

    public String getInviteCode() {
        return inviteCode;
    }

    public UUID getCreatedBy() {
        return createdBy;
    }

    public UUID getTeacherId() {
        return teacherId;
    }

    public void assignTeacher(UUID teacherId) {
        this.teacherId = teacherId;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
