package com.example.homework.config;

import com.example.homework.domain.AlreadyEnrolled;
import com.example.homework.domain.CourseNotFound;
import com.example.homework.domain.DuplicateUser;
import com.example.homework.domain.InvalidInviteCode;
import com.example.homework.domain.Role;
import com.example.homework.domain.UserNotFound;
import com.example.homework.persistence.AppUserEntity;
import com.example.homework.persistence.CourseEntity;
import com.example.homework.persistence.CourseRecord;
import com.example.homework.persistence.CourseRepository;
import com.example.homework.persistence.EnrollmentEntity;
import com.example.homework.persistence.EnrollmentRepository;
import com.example.homework.persistence.UserRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.List;
import java.util.UUID;

@Service
public class CourseService {

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final String CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    private final CourseRepository courses;
    private final EnrollmentRepository enrollments;
    private final UserRepository users;

    public CourseService(CourseRepository courses, EnrollmentRepository enrollments, UserRepository users) {
        this.courses = courses;
        this.enrollments = enrollments;
        this.users = users;
    }

    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    @Transactional
    public CourseRecord create(String title, String description, String actor) {
        AppUserEntity creator = users.findByUsername(actor).orElse(null);
        UUID createdBy = creator == null ? null : creator.getId();
        UUID teacherId = creator != null && creator.getRole() == Role.TEACHER
                ? creator.getId()
                : null;
        String inviteCode = uniqueInviteCode();
        CourseEntity entity = new CourseEntity(
                UUID.randomUUID(), title, description, inviteCode, createdBy, teacherId);
        courses.saveAndFlush(entity);
        return CourseRecord.from(entity);
    }

    /** Teacher edits a course's title and/or description. Null fields are left unchanged. */
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    @Transactional
    public CourseRecord update(UUID id, String title, String description) {
        CourseEntity course = courses.findById(id)
                .orElseThrow(() -> new CourseNotFound(id.toString()));
        if (title != null && !title.isBlank()) {
            course.changeTitle(title);
        }
        if (description != null) {
            course.changeDescription(description);
        }
        courses.saveAndFlush(course);
        return CourseRecord.from(course);
    }

    /**
     * Teacher adds a student to a course by username. The student must exist. Duplicate -> AlreadyEnrolled.
     */
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    @Transactional
    public CourseRecord addStudentByUsername(UUID courseId, String studentUsername) {
        CourseEntity course = courses.findById(courseId)
                .orElseThrow(() -> new CourseNotFound(courseId.toString()));
        UUID studentId = users.findByUsername(studentUsername)
                .orElseThrow(() -> new DuplicateUser(studentUsername))
                .getId();
        if (enrollments.existsByCourseIdAndStudentId(course.getId(), studentId)) {
            throw new AlreadyEnrolled();
        }
        try {
            enrollments.saveAndFlush(new EnrollmentEntity(UUID.randomUUID(), course.getId(), studentId));
        } catch (DataIntegrityViolationException ex) {
            throw new AlreadyEnrolled();
        }
        return CourseRecord.from(course);
    }

    /** Students enrolled in a course (for the teacher's roster). */
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    @Transactional(readOnly = true)
    public List<AppUserEntity> students(UUID courseId) {
        courses.findById(courseId).orElseThrow(() -> new CourseNotFound(courseId.toString()));
        return enrollments.findAllByCourseId(courseId).stream()
                .map(e -> users.findById(e.getStudentId()).orElse(null))
                .filter(java.util.Objects::nonNull)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CourseRecord> findAll() {
        return courses.findAll().stream().map(CourseRecord::from).toList();
    }

    @PreAuthorize("hasRole('TEACHER')")
    @Transactional(readOnly = true)
    public List<CourseRecord> findTeaching(String teacherUsername) {
        AppUserEntity teacher = users.findByUsername(teacherUsername)
                .orElseThrow(() -> new UserNotFound(teacherUsername));
        if (teacher.getRole() != Role.TEACHER) {
            throw new AccessDeniedException("teacher role required");
        }
        return courses.findAllByTeacherIdOrderByTitleAsc(teacher.getId()).stream()
                .map(CourseRecord::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public CourseRecord findById(UUID id) {
        return courses.findById(id)
                .map(CourseRecord::from)
                .orElseThrow(() -> new CourseNotFound(id.toString()));
    }

    /** Courses the given student is enrolled in. */
    @Transactional(readOnly = true)
    public List<CourseRecord> findEnrolled(String studentUsername) {
        UUID studentId = requireUserId(studentUsername);
        return enrollments.findAllByStudentId(studentId).stream()
                .map(e -> courses.findById(e.getCourseId()).orElse(null))
                .filter(java.util.Objects::nonNull)
                .map(CourseRecord::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public boolean isEnrolled(UUID courseId, String studentUsername) {
        UUID studentId = requireUserId(studentUsername);
        return enrollments.existsByCourseIdAndStudentId(courseId, studentId);
    }

    /** Enroll the current student using an invitation code. Idempotent-guarded: duplicates -> AlreadyEnrolled. */
    @Transactional
    public CourseRecord enrollByCode(String inviteCode, String studentUsername) {
        CourseEntity course = courses.findByInviteCode(inviteCode)
                .orElseThrow(() -> new InvalidInviteCode(inviteCode));
        UUID studentId = requireUserId(studentUsername);
        if (enrollments.existsByCourseIdAndStudentId(course.getId(), studentId)) {
            throw new AlreadyEnrolled();
        }
        try {
            enrollments.saveAndFlush(new EnrollmentEntity(UUID.randomUUID(), course.getId(), studentId));
        } catch (DataIntegrityViolationException ex) {
            throw new AlreadyEnrolled();
        }
        return CourseRecord.from(course);
    }

    private UUID requireUserId(String username) {
        return users.findByUsername(username)
                .map(u -> u.getId())
                .orElseThrow(() -> new DuplicateUser(username));
    }

    private String uniqueInviteCode() {
        for (int attempt = 0; attempt < 10; attempt++) {
            String code = randomCode();
            if (!courses.existsByInviteCode(code)) {
                return code;
            }
        }
        throw new IllegalStateException("could not allocate a unique invite code");
    }

    private static String randomCode() {
        StringBuilder sb = new StringBuilder(8);
        for (int i = 0; i < 8; i++) {
            sb.append(CODE_ALPHABET.charAt(RANDOM.nextInt(CODE_ALPHABET.length())));
        }
        return sb.toString();
    }
}
