package com.example.homework.config;

import com.example.homework.domain.AssignmentStatus;
import com.example.homework.domain.DeadlineExceeded;
import com.example.homework.domain.NotEnrolled;
import com.example.homework.domain.SubmissionNotFound;
import com.example.homework.persistence.AssignmentEntity;
import com.example.homework.persistence.AssignmentRepository;
import com.example.homework.persistence.EnrollmentRepository;
import com.example.homework.persistence.SubmissionEntity;
import com.example.homework.persistence.SubmissionFeedbackEntity;
import com.example.homework.persistence.SubmissionFeedbackRepository;
import com.example.homework.persistence.SubmissionRecord;
import com.example.homework.persistence.SubmissionRepository;
import com.example.homework.persistence.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class SubmissionService {

    private final SubmissionRepository submissions;
    private final SubmissionFeedbackRepository feedback;
    private final AssignmentRepository assignments;
    private final EnrollmentRepository enrollments;
    private final UserRepository users;
    private final NotificationService notifications;
    private final Path storageDir;

    public SubmissionService(SubmissionRepository submissions,
                             SubmissionFeedbackRepository feedback,
                             AssignmentRepository assignments,
                             EnrollmentRepository enrollments,
                             UserRepository users,
                             NotificationService notifications,
                             @Value("${app.storage.dir:uploads}") String storageDir) {
        this.submissions = submissions;
        this.feedback = feedback;
        this.assignments = assignments;
        this.enrollments = enrollments;
        this.users = users;
        this.notifications = notifications;
        this.storageDir = Path.of(storageDir);
    }

    /** Submit a textual answer. Fails after the deadline; first submission moves ASSIGNED -> SUBMITTED. */
    @Transactional
    public SubmissionRecord submitText(UUID assignmentId, String text, String studentUsername) {
        AssignmentEntity assignment = loadAssignment(assignmentId);
        UUID studentId = ensureEnrolled(assignment, studentUsername);
        enforceDeadline(assignment, "submit");

        SubmissionEntity entity = new SubmissionEntity(
                UUID.randomUUID(), assignmentId, studentId, text);
        submissions.saveAndFlush(entity);
        advanceToSubmitted(assignment, studentUsername);
        notifications.notifyUser(studentUsername,
                "Submission received for assignment " + assignment.getBusinessKey());
        return SubmissionRecord.from(entity);
    }

    /** Attach a file to a submission (creates the submission if needed). */
    @Transactional
    public SubmissionRecord uploadFile(UUID assignmentId, MultipartFile file, String studentUsername) {
        AssignmentEntity assignment = loadAssignment(assignmentId);
        UUID studentId = ensureEnrolled(assignment, studentUsername);
        enforceDeadline(assignment, "upload");

        String stored = storeFile(assignmentId, file);

        SubmissionEntity entity = submissions
                .findAllByAssignmentIdAndStudentIdOrderBySubmittedAtDesc(assignmentId, studentId)
                .stream().findFirst()
                .orElseGet(() -> new SubmissionEntity(
                        UUID.randomUUID(), assignmentId, studentId, null));
        entity.attachFile(file.getOriginalFilename(), stored);
        submissions.saveAndFlush(entity);
        advanceToSubmitted(assignment, studentUsername);
        notifications.notifyUser(studentUsername,
                "File '" + file.getOriginalFilename() + "' uploaded for " + assignment.getBusinessKey());
        return SubmissionRecord.from(entity);
    }

    /** Edit an existing submission's text answer, only before the deadline. */
    @Transactional
    public SubmissionRecord editText(UUID submissionId, String text, String studentUsername) {
        SubmissionEntity entity = submissions.findById(submissionId)
                .orElseThrow(() -> new SubmissionNotFound(submissionId.toString()));
        UUID studentId = requireUserId(studentUsername);
        if (!entity.getStudentId().equals(studentId)) {
            throw new NotEnrolled();
        }
        AssignmentEntity assignment = loadAssignment(entity.getAssignmentId());
        enforceDeadline(assignment, "edit");
        entity.editTextAnswer(text);
        submissions.saveAndFlush(entity);
        return SubmissionRecord.from(entity);
    }

    @Transactional(readOnly = true)
    public List<SubmissionRecord> history(UUID assignmentId, String studentUsername) {
        AssignmentEntity assignment = loadAssignment(assignmentId);
        UUID studentId = ensureEnrolled(assignment, studentUsername);
        return submissions
                .findAllByAssignmentIdAndStudentIdOrderBySubmittedAtDesc(assignmentId, studentId)
                .stream().map(SubmissionRecord::from).toList();
    }

    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    @Transactional(readOnly = true)
    public List<SubmissionRecord> allForAssignment(UUID assignmentId, String actor) {
        loadAssignment(assignmentId);
        return submissions.findAllByAssignmentIdOrderBySubmittedAtDesc(assignmentId)
                .stream().map(SubmissionRecord::from).toList();
    }

    /** Teacher grades / comments a submission; notifies the student. */
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    @Transactional
    public SubmissionRecord grade(UUID submissionId, Integer grade, String comment) {
        SubmissionEntity submission = submissions.findById(submissionId)
                .orElseThrow(() -> new SubmissionNotFound(submissionId.toString()));
        AssignmentEntity assignment = loadAssignment(submission.getAssignmentId());
        if (grade != null && assignment.getMaxPoints() != null && grade > assignment.getMaxPoints()) {
            throw new IllegalArgumentException(
                    "grade " + grade + " exceeds max points " + assignment.getMaxPoints());
        }
        SubmissionFeedbackEntity existing = feedback.findById(submissionId).orElse(null);
        if (existing == null) {
            feedback.saveAndFlush(new SubmissionFeedbackEntity(submissionId, grade, comment));
        } else {
            existing.update(grade, comment);
            feedback.saveAndFlush(existing);
        }
        if (assignment.getStatus() == AssignmentStatus.SUBMITTED) {
            assignment.changeStatus(AssignmentStatus.CHECKED);
        }
        users.findById(submission.getStudentId())
                .ifPresent(u -> notifications.notifyUser(u.getUsername(),
                        "Your submission for " + assignment.getBusinessKey()
                                + " was graded" + (grade != null ? (": " + grade) : "")));
        return SubmissionRecord.from(submission);
    }

    @Transactional(readOnly = true)
    public SubmissionFeedbackEntity feedbackFor(UUID submissionId) {
        return feedback.findById(submissionId).orElse(null);
    }

    /** Teacher returns a submission for revision, optionally with a comment; notifies the student. */
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    @Transactional
    public SubmissionRecord returnForRevision(UUID submissionId, String comment) {
        SubmissionEntity submission = submissions.findById(submissionId)
                .orElseThrow(() -> new SubmissionNotFound(submissionId.toString()));
        SubmissionFeedbackEntity existing = feedback.findById(submissionId).orElse(null);
        if (existing == null) {
            existing = new SubmissionFeedbackEntity(submissionId, null, comment);
            existing.markReturned(comment);
            feedback.saveAndFlush(existing);
        } else {
            existing.markReturned(comment);
            feedback.saveAndFlush(existing);
        }
        AssignmentEntity assignment = loadAssignment(submission.getAssignmentId());
        users.findById(submission.getStudentId())
                .ifPresent(u -> notifications.notifyUser(u.getUsername(),
                        "Your submission for " + assignment.getBusinessKey()
                                + " was returned for revision"
                                + (comment != null && !comment.isBlank() ? ": " + comment : "")));
        return SubmissionRecord.from(submission);
    }

    // --- helpers -----------------------------------------------------------

    private AssignmentEntity loadAssignment(UUID assignmentId) {
        return assignments.findById(assignmentId)
                .orElseThrow(() -> new com.example.homework.domain.AssignmentNotFound(assignmentId.toString()));
    }

    private UUID requireUserId(String username) {
        return users.findByUsername(username)
                .map(u -> u.getId())
                .orElseThrow(() -> new NotEnrolled());
    }

    /** The student must be enrolled in the assignment's course (assignments without a course are open). */
    private UUID ensureEnrolled(AssignmentEntity assignment, String studentUsername) {
        UUID studentId = requireUserId(studentUsername);
        if (assignment.getCourseId() != null
                && !enrollments.existsByCourseIdAndStudentId(assignment.getCourseId(), studentId)) {
            throw new NotEnrolled();
        }
        return studentId;
    }

    private void enforceDeadline(AssignmentEntity assignment, String action) {
        Instant deadline = assignment.getDeadline();
        if (deadline != null && Instant.now().isAfter(deadline)) {
            throw new DeadlineExceeded("cannot " + action + ": deadline passed at " + deadline);
        }
    }

    private void advanceToSubmitted(AssignmentEntity assignment, String studentUsername) {
        if (assignment.getStatus() == AssignmentStatus.ASSIGNED) {
            assignment.changeStatus(AssignmentStatus.SUBMITTED);
        }
    }

    private String storeFile(UUID assignmentId, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new DeadlineExceeded("uploaded file is empty");
        }
        try {
            Path dir = storageDir.resolve(assignmentId.toString());
            Files.createDirectories(dir);
            String safeName = UUID.randomUUID() + "-" + sanitize(file.getOriginalFilename());
            Path target = dir.resolve(safeName);
            file.transferTo(target.toAbsolutePath());
            return target.toString();
        } catch (IOException ex) {
            throw new UncheckedIOException("could not store uploaded file", ex);
        }
    }

    private static String sanitize(String name) {
        if (name == null || name.isBlank()) {
            return "file";
        }
        return Path.of(name).getFileName().toString().replaceAll("[^A-Za-z0-9._-]", "_");
    }
}
