package com.example.homework.config;

import com.example.homework.domain.CourseNotFound;
import com.example.homework.handler.GradebookEntry;
import com.example.homework.handler.GradebookResponse;
import com.example.homework.handler.GradebookRow;
import com.example.homework.persistence.AppUserEntity;
import com.example.homework.persistence.AssignmentEntity;
import com.example.homework.persistence.AssignmentRepository;
import com.example.homework.persistence.CourseEntity;
import com.example.homework.persistence.CourseRepository;
import com.example.homework.persistence.EnrollmentRepository;
import com.example.homework.persistence.SubmissionEntity;
import com.example.homework.persistence.SubmissionFeedbackEntity;
import com.example.homework.persistence.SubmissionFeedbackRepository;
import com.example.homework.persistence.SubmissionRepository;
import com.example.homework.persistence.UserRepository;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
public class GradebookService {

    private final CourseRepository courses;
    private final AssignmentRepository assignments;
    private final EnrollmentRepository enrollments;
    private final SubmissionRepository submissions;
    private final SubmissionFeedbackRepository feedback;
    private final UserRepository users;

    public GradebookService(CourseRepository courses,
                            AssignmentRepository assignments,
                            EnrollmentRepository enrollments,
                            SubmissionRepository submissions,
                            SubmissionFeedbackRepository feedback,
                            UserRepository users) {
        this.courses = courses;
        this.assignments = assignments;
        this.enrollments = enrollments;
        this.submissions = submissions;
        this.feedback = feedback;
        this.users = users;
    }

    /** Build the gradebook: every enrolled student × every course assignment, with the latest grade. */
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    @Transactional(readOnly = true)
    public GradebookResponse gradebook(UUID courseId) {
        CourseEntity course = courses.findById(courseId)
                .orElseThrow(() -> new CourseNotFound(courseId.toString()));
        List<AssignmentEntity> courseAssignments =
                assignments.findAllByCourseIdOrderByCreatedAtAsc(courseId);

        List<AppUserEntity> students = enrollments.findAllByCourseId(courseId).stream()
                .map(e -> users.findById(e.getStudentId()).orElse(null))
                .filter(java.util.Objects::nonNull)
                .sorted(Comparator.comparing(AppUserEntity::getUsername))
                .toList();

        List<GradebookRow> rows = new ArrayList<>();
        for (AppUserEntity student : students) {
            List<GradebookEntry> entries = new ArrayList<>();
            for (AssignmentEntity assignment : courseAssignments) {
                entries.add(entryFor(student.getId(), assignment));
            }
            rows.add(new GradebookRow(student.getId(), student.getUsername(), entries));
        }
        return new GradebookResponse(course.getId(), course.getTitle(), rows);
    }

    /** Export the course gradebook as CSV. */
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    @Transactional(readOnly = true)
    public String gradebookCsv(UUID courseId) {
        GradebookResponse book = gradebook(courseId);
        StringBuilder sb = new StringBuilder();
        sb.append("student,");
        List<UUID> assignmentIds = new ArrayList<>();
        List<String> headers = new ArrayList<>();
        if (!book.rows().isEmpty()) {
            for (GradebookEntry e : book.rows().get(0).entries()) {
                assignmentIds.add(e.assignmentId());
                headers.add(csv(e.businessKey()) + " [" + e.maxPoints() + "]");
            }
        } else {
            for (AssignmentEntity a : assignments.findAllByCourseIdOrderByCreatedAtAsc(courseId)) {
                assignmentIds.add(a.getId());
                headers.add(csv(a.getBusinessKey()) + " [" + a.getMaxPoints() + "]");
            }
        }
        sb.append(String.join(",", headers)).append("\n");

        for (GradebookRow row : book.rows()) {
            sb.append(csv(row.username()));
            for (GradebookEntry e : row.entries()) {
                sb.append(',');
                if (e.grade() != null) {
                    sb.append(e.grade());
                } else if (e.returned()) {
                    sb.append("returned");
                } else if (e.submitted()) {
                    sb.append("submitted");
                } else {
                    sb.append("");
                }
            }
            sb.append('\n');
        }
        return sb.toString();
    }

    private GradebookEntry entryFor(UUID studentId, AssignmentEntity assignment) {
        List<SubmissionEntity> subs = submissions
                .findAllByAssignmentIdAndStudentIdOrderBySubmittedAtDesc(assignment.getId(), studentId);
        if (subs.isEmpty()) {
            return new GradebookEntry(assignment.getId(), assignment.getBusinessKey(),
                    assignment.getTitle(), assignment.getMaxPoints(), null, null, false, false);
        }
        SubmissionEntity latest = subs.get(0);
        SubmissionFeedbackEntity fb = feedback.findById(latest.getId()).orElse(null);
        return new GradebookEntry(
                assignment.getId(),
                assignment.getBusinessKey(),
                assignment.getTitle(),
                assignment.getMaxPoints(),
                fb == null ? null : fb.getGrade(),
                fb == null ? null : fb.getComment(),
                fb != null && fb.isReturned(),
                true);
    }

    private static String csv(String value) {
        if (value == null) {
            return "";
        }
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }
}
