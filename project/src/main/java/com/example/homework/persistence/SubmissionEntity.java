package com.example.homework.persistence;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "submission")
public class SubmissionEntity {

    @Id
    private UUID id;

    @Column(name = "assignment_id", nullable = false)
    private UUID assignmentId;

    @Column(name = "student_id", nullable = false)
    private UUID studentId;

    @Column(name = "text_answer", columnDefinition = "text")
    private String textAnswer;

    @Column(name = "file_name", columnDefinition = "text")
    private String fileName;

    @Column(name = "file_path", columnDefinition = "text")
    private String filePath;

    @Column(name = "submitted_at", insertable = false, updatable = false)
    private Instant submittedAt;

    protected SubmissionEntity() {
    }

    public SubmissionEntity(UUID id, UUID assignmentId, UUID studentId, String textAnswer) {
        this.id = id;
        this.assignmentId = assignmentId;
        this.studentId = studentId;
        this.textAnswer = textAnswer;
    }

    public UUID getId() {
        return id;
    }

    public UUID getAssignmentId() {
        return assignmentId;
    }

    public UUID getStudentId() {
        return studentId;
    }

    public String getTextAnswer() {
        return textAnswer;
    }

    public String getFileName() {
        return fileName;
    }

    public String getFilePath() {
        return filePath;
    }

    public Instant getSubmittedAt() {
        return submittedAt;
    }

    /** Edit the textual answer (allowed by the service only before the deadline). */
    public void editTextAnswer(String textAnswer) {
        this.textAnswer = textAnswer;
    }

    public void attachFile(String fileName, String filePath) {
        this.fileName = fileName;
        this.filePath = filePath;
    }
}
