package com.example.homework.config;

import com.example.homework.domain.AssignmentId;
import com.example.homework.domain.AssignmentKey;
import com.example.homework.domain.AssignmentNotifier;
import com.example.homework.domain.AssignmentNotFound;
import com.example.homework.domain.AssignmentStatus;
import com.example.homework.domain.CourseNotFound;
import com.example.homework.domain.DuplicateAssignment;
import com.example.homework.domain.Rule;
import com.example.homework.domain.Role;
import com.example.homework.domain.UserNotFound;
import com.example.homework.persistence.AppUserEntity;
import com.example.homework.persistence.AssignmentEntity;
import com.example.homework.persistence.AssignmentRecord;
import com.example.homework.persistence.AssignmentRepository;
import com.example.homework.persistence.CourseEntity;
import com.example.homework.persistence.CourseRepository;
import com.example.homework.persistence.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.beans.factory.annotation.Autowired;
import java.util.List;
import java.util.UUID;

@Service
public class AssignmentService {
    private static final String TITLE_MISSING = "Assignment title cannot be null or blank";
    private static final Logger log = LoggerFactory.getLogger(AssignmentService.class);
    private final Rule rules;
    private final AssignmentRepository assignments;
    private final UserRepository users;
    private final CourseRepository courses;
    private final AssignmentNotifier notifier;

    @Autowired
    public AssignmentService(Rule rules, AssignmentRepository assignments, UserRepository users,
                             CourseRepository courses, AssignmentNotifier notifier) {
        this.rules = rules;
        this.assignments = assignments;
        this.users = users;
        this.courses = courses;
        this.notifier = notifier;
    }

    public AssignmentService(Rule rules, AssignmentRepository assignments, UserRepository users,
                             AssignmentNotifier notifier) {
        this(rules, assignments, users, null, notifier);
    }

    public AssignmentService(Rule rules, AssignmentRepository assignments, AssignmentNotifier notifier) {
        this(rules, assignments, null, null, notifier);
    }

    private void requireCourseAccess(String actor, UUID courseId) {
        if (actor == null || actor.isBlank()) {
            return;
        }
        AppUserEntity user = requireActor(actor);
        if (user.getRole() == Role.ADMIN) {
            return;
        }
        if (user.getRole() != Role.TEACHER || courseId == null) {
            throw new AccessDeniedException("a teacher must use an assigned course");
        }
        requireAssignedCourse(user, courseId);
    }

    private void requireAssignmentAccess(AssignmentEntity assignment, String actor) {
        if (actor == null || actor.isBlank()) {
            return;
        }
        AppUserEntity user = requireActor(actor);
        if (user.getRole() == Role.ADMIN) {
            return;
        }
        if (user.getRole() != Role.TEACHER) {
            throw new AccessDeniedException("teacher role required");
        }
        if (assignment.getCourseId() != null) {
            requireAssignedCourse(user, assignment.getCourseId());
        } else if (!user.getId().equals(assignment.getCreatedBy())) {
            throw new AccessDeniedException("assignment is not owned by this teacher");
        }
    }

    private AppUserEntity requireActor(String actor) {
        if (users == null || courses == null) {
            throw new IllegalStateException("user and course repositories are required for assignment authorization");
        }
        return users.findByUsername(actor).orElseThrow(() -> new UserNotFound(actor));
    }

    private void requireAssignedCourse(AppUserEntity teacher, UUID courseId) {
        CourseEntity course = courses.findById(courseId)
                .orElseThrow(() -> new CourseNotFound(courseId.toString()));
        if (!teacher.getId().equals(course.getTeacherId())) {
            throw new AccessDeniedException("teacher is not assigned to this course");
        }
    }

    public AssignmentStatus move(AssignmentId id, AssignmentStatus from, AssignmentStatus to) {
        if (id == null) {
            throw new IllegalStateException("Assignment id cannot be null");
        }
        rules.check(from, to);
        notifier.statusChanged(id, to);
        return to;
    }

    @Transactional
    public AssignmentStatus move(String businessKey, AssignmentStatus to) {
        AssignmentEntity assignment = load(businessKey);
        rules.check(assignment.getStatus(), to);
        assignment.changeStatus(to);
        notifier.statusChanged(new AssignmentId(assignment.getId().toString()), to);
        return to;
    }

    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    @Transactional
    public AssignmentRecord approve(UUID id, String actor) {
        AssignmentEntity assignment = assignments.findById(id)
                .orElseThrow(() -> new AssignmentNotFound(id.toString()));
        rules.check(assignment.getStatus(), AssignmentStatus.APPROVED);
        assignment.changeStatus(AssignmentStatus.APPROVED);
        notifier.statusChanged(new AssignmentId(id.toString()), AssignmentStatus.APPROVED);
        log.info("Assignment {} approved by {}", id, actor);
        return AssignmentRecord.from(assignment);
    }

    @Transactional(readOnly = true)
    public AssignmentRecord find(String businessKey) {
        return AssignmentRecord.from(load(businessKey));
    }

    @Transactional(readOnly = true)
    public List<AssignmentRecord> findAll() {
        return assignments.findAllByOrderByCreatedAtAscBusinessKeyAsc().stream()
                .map(AssignmentRecord::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public AssignmentRecord findById(UUID id) {
        return assignments.findById(id)
                .map(AssignmentRecord::from)
                .orElseThrow(() -> new AssignmentNotFound(id.toString()));
    }

                @Transactional
    public AssignmentRecord register(AssignmentId id, String businessKey, String title, String actor) {
        return register(id, businessKey, title, actor, null, null);
    }

    @Transactional
    public AssignmentRecord register(AssignmentId id, String businessKey, String title, String actor,
                                     UUID courseId, java.time.Instant deadline) {
        return register(id, businessKey, title, actor, courseId, deadline, null);
    }

    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    @Transactional
    public AssignmentRecord register(AssignmentId id, String businessKey, String title, String actor,
                                     UUID courseId, java.time.Instant deadline, Integer maxPoints) {
        return register(id, businessKey, title, actor, courseId, deadline, maxPoints, null);
    }

    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    @Transactional
    public AssignmentRecord register(AssignmentId id, String businessKey, String title, String actor,
                                     UUID courseId, java.time.Instant deadline, Integer maxPoints,
                                     String description) {
        AssignmentKey key = new AssignmentKey(businessKey);
        requireTitle(title);
        requireCourseAccess(actor, courseId);
        UUID createdBy = resolveUser(actor);
        return insert(id.uuid(), key, title, createdBy, courseId, deadline, maxPoints, description);
    }

    /** Teacher edits an assignment's title, description, deadline and/or maximum points. */
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    @Transactional
    public AssignmentRecord update(UUID id, String title, java.time.Instant deadline, Integer maxPoints,
                                   String description, String actor) {
        AssignmentEntity assignment = assignments.findById(id)
                .orElseThrow(() -> new AssignmentNotFound(id.toString()));
        requireAssignmentAccess(assignment, actor);
        if (title != null && !title.isBlank()) {
            assignment.changeTitle(title);
        }
        if (deadline != null) {
            assignment.changeDeadline(deadline);
        }
        if (maxPoints != null) {
            assignment.changeMaxPoints(maxPoints);
        }
        if (description != null) {
            assignment.changeDescription(description);
        }
        assignments.saveAndFlush(assignment);
        log.info("Assignment {} updated by {}", id, actor);
        return AssignmentRecord.from(assignment);
    }

    @Transactional
    public AssignmentRecord register(AssignmentId id, String businessKey, String title) {
        return register(id, businessKey, title, null);
    }

    @Transactional
    public void insertTwice(String businessKey) {
        AssignmentKey key = new AssignmentKey(businessKey);
        assignments.saveAndFlush(
                new AssignmentEntity(UUID.randomUUID(), key.value(), AssignmentStatus.ASSIGNED, "Essay"));
        insert(UUID.randomUUID(), key, "Essay again");
    }

    private AssignmentRecord insert(UUID id, AssignmentKey key, String title) {
        return insert(id, key, title, null);
    }

    private UUID resolveUser(String actor) {
        if (actor == null || actor.isBlank() || users == null) {
            return null;
        }
        return users.findByUsername(actor).map(u -> u.getId()).orElse(null);
    }

                private AssignmentRecord insert(UUID id, AssignmentKey key, String title, UUID createdBy) {
        return insert(id, key, title, createdBy, null, null, null);
    }

    private AssignmentRecord insert(UUID id, AssignmentKey key, String title, UUID createdBy,
                                    UUID courseId, java.time.Instant deadline) {
        return insert(id, key, title, createdBy, courseId, deadline, null);
    }

    private AssignmentRecord insert(UUID id, AssignmentKey key, String title, UUID createdBy,
                                    UUID courseId, java.time.Instant deadline, Integer maxPoints) {
        return insert(id, key, title, createdBy, courseId, deadline, maxPoints, null);
    }

    private AssignmentRecord insert(UUID id, AssignmentKey key, String title, UUID createdBy,
                                    UUID courseId, java.time.Instant deadline, Integer maxPoints,
                                    String description) {
        AssignmentEntity entity = new AssignmentEntity(
                id, key.value(), AssignmentStatus.ASSIGNED, title, createdBy, courseId, deadline,
                maxPoints, description);
        try {
            assignments.saveAndFlush(entity);
        } catch (DataIntegrityViolationException ex) {
            throw new DuplicateAssignment(key.value());
        }
        return AssignmentRecord.from(entity);
    }

    private AssignmentEntity load(String businessKey) {
        return assignments.findByBusinessKey(businessKey)
                .orElseThrow(() -> new IllegalStateException("No assignment with key " + businessKey));
    }

    private static void requireTitle(String title) {
        if (title == null || title.isBlank()) {
            throw new IllegalStateException(TITLE_MISSING);
        }
    }
}
