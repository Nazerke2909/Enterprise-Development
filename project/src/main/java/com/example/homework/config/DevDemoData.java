package com.example.homework.config;

import com.example.homework.domain.AssignmentStatus;
import com.example.homework.persistence.AssignmentEntity;
import com.example.homework.persistence.AssignmentRepository;
import com.example.homework.persistence.CourseEntity;
import com.example.homework.persistence.CourseRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

/** Laptop only: a demo course, a CHECKED row so the senior role can approve, and an open homework. */
@Component
@Profile("dev")
public class DevDemoData implements CommandLineRunner {

    static final String KEY = "HW-DEMO-APPROVE";
    static final String HOMEWORK_KEY = "HW-DEMO-SUBMIT";
    static final String INVITE_CODE = "DEMO-2026";

    private final AssignmentRepository assignments;
    private final CourseRepository courses;

    public DevDemoData(AssignmentRepository assignments, CourseRepository courses) {
        this.assignments = assignments;
        this.courses = courses;
    }

    @Override
    public void run(String... args) {
        CourseEntity course = courses.findByInviteCode(INVITE_CODE)
                .orElseGet(() -> courses.save(new CourseEntity(
                        UUID.randomUUID(),
                        "Demo course",
                        "Enroll with invitation code " + INVITE_CODE,
                        INVITE_CODE,
                        null)));

        AssignmentEntity row = assignments.findByBusinessKey(KEY)
                .orElseGet(() -> new AssignmentEntity(
                        UUID.randomUUID(), KEY, AssignmentStatus.CHECKED, "Demo: ready to approve"));
        row.changeStatus(AssignmentStatus.CHECKED);
        assignments.save(row);

        if (assignments.findByBusinessKey(HOMEWORK_KEY).isEmpty()) {
            assignments.save(new AssignmentEntity(
                    UUID.randomUUID(), HOMEWORK_KEY, AssignmentStatus.ASSIGNED,
                    "Demo: submit your homework", null, course.getId(),
                    Instant.now().plus(7, ChronoUnit.DAYS)));
        }
    }
}
