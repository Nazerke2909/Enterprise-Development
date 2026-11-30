package com.example.homework.config;

import com.example.homework.domain.CannotModifySelf;
import com.example.homework.domain.CourseNotFound;
import com.example.homework.domain.InvalidCourseTeacher;
import com.example.homework.domain.Role;
import com.example.homework.domain.TeacherAssignedToCourses;
import com.example.homework.domain.UserNotFound;
import com.example.homework.handler.SystemLogEntry;
import com.example.homework.persistence.AppUserEntity;
import com.example.homework.persistence.AssignmentRepository;
import com.example.homework.persistence.CourseEntity;
import com.example.homework.persistence.CourseRecord;
import com.example.homework.persistence.CourseRepository;
import com.example.homework.persistence.EnrollmentRepository;
import com.example.homework.persistence.NotificationRepository;
import com.example.homework.persistence.SubmissionRepository;
import com.example.homework.persistence.UserRepository;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Administrative operations: user management, blocking, role assignment,
 * course administration, platform statistics and recent system logs.
 *
 * <p>Every method is guarded by {@code hasRole('ADMIN')} so the behaviour holds even
 * if a route is ever added without an explicit security rule.
 */
@Service
public class AdminService {

    private final UserRepository users;
    private final CourseRepository courses;
    private final AssignmentRepository assignments;
    private final EnrollmentRepository enrollments;
    private final SubmissionRepository submissions;
    private final NotificationRepository notifications;
    private final InMemoryLogStore logs;
    private final RegistrationService registration;

    public AdminService(UserRepository users,
                        CourseRepository courses,
                        AssignmentRepository assignments,
                        EnrollmentRepository enrollments,
                        SubmissionRepository submissions,
                        NotificationRepository notifications,
                        InMemoryLogStore logs,
                        RegistrationService registration) {
        this.users = users;
        this.courses = courses;
        this.assignments = assignments;
        this.enrollments = enrollments;
        this.submissions = submissions;
        this.notifications = notifications;
        this.logs = logs;
        this.registration = registration;
    }

    /** All users, ordered by username. */
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional(readOnly = true)
    public List<AppUserEntity> listUsers() {
        return users.findAllByOrderByUsernameAsc();
    }

    /** Create a user with the role selected by an administrator. */
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public AppUserEntity createUser(String username, String password, Role role) {
        return registration.register(username, password, role);
    }

    /** Block a user so they can no longer authenticate. Admins cannot block themselves. */
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public AppUserEntity blockUser(UUID id, String actor) {
        AppUserEntity user = requireUser(id);
        guardSelf(user, actor, "block");
        user.changeBlocked(true);
        return users.saveAndFlush(user);
    }

    /** Unblock a previously blocked user. */
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public AppUserEntity unblockUser(UUID id, String actor) {
        AppUserEntity user = requireUser(id);
        user.changeBlocked(false);
        return users.saveAndFlush(user);
    }

    /** Assign a new role to a user. Admins cannot change their own role. */
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public AppUserEntity assignRole(UUID id, Role role, String actor) {
        AppUserEntity user = requireUser(id);
        guardSelf(user, actor, "change the role of");
        if (user.getRole() == Role.TEACHER && role != Role.TEACHER && courses.existsByTeacherId(id)) {
            throw new TeacherAssignedToCourses();
        }
        user.changeRole(role);
        return users.saveAndFlush(user);
    }

    /** Every course on the platform, regardless of enrolment. */
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional(readOnly = true)
    public List<CourseRecord> listAllCourses() {
        return courses.findAll().stream().map(CourseRecord::from).toList();
    }

    /** Assign or unassign a course teacher. */
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public CourseRecord assignCourseTeacher(UUID courseId, UUID teacherId) {
        CourseEntity course = courses.findById(courseId)
                .orElseThrow(() -> new CourseNotFound(courseId.toString()));
        if (teacherId != null) {
            AppUserEntity teacher = requireUser(teacherId);
            if (teacher.getRole() != Role.TEACHER || teacher.isBlocked()) {
                throw new InvalidCourseTeacher();
            }
        }
        course.assignTeacher(teacherId);
        return CourseRecord.from(courses.saveAndFlush(course));
    }

    /** Remove a course entirely. */
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public void deleteCourse(UUID id) {
        if (!courses.existsById(id)) {
            throw new CourseNotFound(id.toString());
        }
        courses.deleteById(id);
    }

    /** Aggregate, non-sensitive platform counts. */
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional(readOnly = true)
    public Map<String, Long> statistics() {
        Map<String, Long> counts = new LinkedHashMap<>();
        long totalUsers = users.count();
        counts.put("totalUsers", totalUsers);
        counts.put("students", users.countByRole(Role.STUDENT));
        counts.put("teachers", users.countByRole(Role.TEACHER));
        counts.put("admins", users.countByRole(Role.ADMIN));
        counts.put("blockedUsers", users.countByBlocked(true));
        counts.put("totalCourses", courses.count());
        counts.put("totalAssignments", assignments.count());
        counts.put("totalEnrollments", enrollments.count());
        counts.put("totalSubmissions", submissions.count());
        counts.put("totalNotifications", notifications.count());
        return counts;
    }

    /** Most recent captured log events, newest first. */
    @PreAuthorize("hasRole('ADMIN')")
    public List<SystemLogEntry> recentLogs(int limit) {
        return logs.recent(limit);
    }

    private AppUserEntity requireUser(UUID id) {
        return users.findById(id).orElseThrow(() -> new UserNotFound(id.toString()));
    }

    private static void guardSelf(AppUserEntity user, String actor, String action) {
        if (user.getUsername().equals(actor)) {
            throw new CannotModifySelf(action);
        }
    }
}
