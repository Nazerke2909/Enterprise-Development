package com.example.homework.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "submission_feedback")
public class SubmissionFeedbackEntity {

    @Id
    @Column(name = "submission_id")
    private UUID submissionId;

    @Column
    private Integer grade;

    @Column(columnDefinition = "text")
    private String comment;

    @Column(nullable = false)
    private boolean returned;

    @Column(name = "updated_at", insertable = false, updatable = false)
    private Instant updatedAt;

    protected SubmissionFeedbackEntity() {
    }

    public SubmissionFeedbackEntity(UUID submissionId, Integer grade, String comment) {
        this.submissionId = submissionId;
        this.grade = grade;
        this.comment = comment;
    }

    public UUID getSubmissionId() {
        return submissionId;
    }

    public Integer getGrade() {
        return grade;
    }

    public String getComment() {
        return comment;
    }

    public boolean isReturned() {
        return returned;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void update(Integer grade, String comment) {
        this.grade = grade;
        this.comment = comment;
        this.returned = false;
    }

    /** Mark the submission as sent back for revision (clears any grade). */
    public void markReturned(String comment) {
        this.returned = true;
        this.grade = null;
        this.comment = comment;
    }
}
