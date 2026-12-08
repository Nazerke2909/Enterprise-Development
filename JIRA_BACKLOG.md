# Jira backlog — Quanta (Homework Management System)

Ready-to-import list of Jira issues for this project.
**Quanta** is a web system for managing homework assignments: students submit work,
teachers grade it, and admins manage the platform.

- **Project key (example):** `QUA`
- **Issue types:** Epic = large theme, Story = user-facing feature, Task = technical work
- **Priorities:** Highest / High / Medium / Low
- **Story points** are shown in `[]` at the end of each summary (safe to delete)

---

## Epic 1. Core domain and status transition rules

**Description:** The main entity of the project is the Assignment with a status.
Transitions are validated by small rules (Rule + RuleChain); the domain layer has no Spring dependency.

| Type | Summary | Priority | SP | Description / Definition of Done |
|---|---|---|---|---|
| Task | Model the Assignment domain [3] | Highest | 3 | Classes `AssignmentId`, `AssignmentKey`, `AssignmentStatus` (`ASSIGNED`, `SUBMITTED`, `CHECKED`, `APPROVED`), domain exceptions. `domain` never imports `org.springframework` (enforced by `DomainHasNoSpringTest`). |
| Story | Implement status transition rules [5] | Highest | 5 | `Rule` interface, `RuleChain` (stops at the first failure), `TransitionRule` (allowed: ASSIGNED→SUBMITTED, SUBMITTED→CHECKED, CHECKED→APPROVED), `ApprovedIsFinalRule` (APPROVED is final). |
| Task | Unit-test the transition rules [2] | High | 2 | `RuleChainTest`, `TransitionRuleTest`, `ApprovedIsFinalRuleTest`, `AssignmentPolicyTest`. |
| Task | Document the transition table in README [1] | Low | 1 | From/To/Allowed table plus business rationale for forbidden transitions (CHECKED→ASSIGNED, APPROVED→SUBMITTED). |

---

## Epic 2. Persistence layer (JPA + PostgreSQL + Flyway)

**Description:** PostgreSQL is the only database, the schema is owned by Flyway migrations,
Hibernate only validates it (`ddl-auto=validate`).

| Type | Summary | Priority | SP | Description / Definition of Done |
|---|---|---|---|---|
| Task | Set up PostgreSQL and Flyway [3] | Highest | 3 | Migrations in `db/migration`, `baseline-on-migrate`. `V1__create_assignment.sql` (id, business_key UNIQUE, status with CHECK, title). |
| Task | Implement assignment persistence [3] | High | 3 | `AssignmentEntity`, `AssignmentRepository` (Spring Data JPA), `AssignmentStatusConverter`, read model `AssignmentRecord`. |
| Task | Handle duplicate business_key [1] | Medium | 1 | `DataIntegrityViolationException` → domain `DuplicateAssignment`. |
| Task | Users, courses and enrollments tables [3] | High | 3 | `V2__create_app_user.sql`, `V3__add_owner_to_assignment.sql`, `V4__create_course.sql`, `V5__create_enrollment.sql`. |
| Task | Submissions, feedback and notifications tables [3] | High | 3 | `V7__create_submission.sql`, `V8__create_notification.sql`, `V10__add_returned_to_submission_feedback.sql`. |
| Task | Extend assignment: course, deadline, max points, description [2] | High | 2 | `V6` (course + deadline), `V9` (max_points), `V14` (description). |
| Task | Course materials table [1] | Medium | 1 | `V11__create_course_material.sql` + `CourseMaterialEntity`/`Repository`. |
| Task | Add blocked flag to users [1] | Medium | 1 | `V12__add_blocked_to_app_user.sql`, blocked accounts rejected by `UserDetailsService`. |
| Task | Assign a teacher to a course [1] | Medium | 1 | `V13__add_course_teacher.sql`, `TeacherAssignedToCourses`, `InvalidCourseTeacher`. |
| Task | Email verification on registration [3] | High | 3 | `V15__add_email_verification.sql` (users.email_verified, email_verification with code_hash, TTL, attempts ≤ 5). |

---

## Epic 3. Service layer and transactions

| Type | Summary | Priority | SP | Description / Definition of Done |
|---|---|---|---|---|
| Story | AssignmentService: create / read / change status [5] | Highest | 5 | `@Service`, `@Transactional`: register with businessKey, find by key/ID, `move()`, `approve()`, `update()`. |
| Task | Transactional behaviour and rollback [2] | High | 2 | `AssignmentTransactionTest`, `AssignmentServiceMockedPortTest`. |
| Story | Course, enrollment and material services [5] | High | 5 | `CourseService` (create course, invite code, edit, add students), `CourseMaterialService` (upload/delete files). |
| Story | Submission service [5] | High | 5 | Text and file submission, submission history, reject submit/edit after the deadline (`DeadlineExceeded` → 409). |
| Story | Grading and return-for-revision [3] | High | 3 | Feedback with grade + comment, `grade ≤ maxPoints` validation, return sets `returned=true` and clears the grade. |
| Story | Course gradebook + CSV export [3] | Medium | 3 | `GET /api/v1/courses/{id}/gradebook`, `GET /api/v1/courses/{id}/gradebook/export`. |

---

## Epic 4. REST API and error handling

| Type | Summary | Priority | SP | Description / Definition of Done |
|---|---|---|---|---|
| Story | Assignment CRUD endpoints [3] | Highest | 3 | `POST/PUT/GET /api/v1/assignments`, `POST /{id}/approve`. DTOs + Bean Validation. |
| Story | Course, enrollment and material endpoints [3] | High | 3 | `CourseController`, `CourseMaterialController`, `EnrollRequest`, `UpdateCourseRequest`. |
| Story | Submission and feedback endpoints [3] | High | 3 | `SubmissionController`: file upload (multipart, 25 MB), text answer, edit, history, feedback, return. |
| Task | Unified API error format [2] | High | 2 | `ApiError` (`code`, `message`, `correlationId`), `ApiExceptionHandler`, codes VALIDATION / NOT_FOUND / FORBIDDEN / DEADLINE_EXCEEDED etc. |
| Task | Swagger / OpenAPI documentation [2] | Medium | 2 | springdoc: `/swagger-ui.html`, `/v3/api-docs`, `@Operation`/`@ApiResponse` on controllers. |
| Task | Frontend SPA for daily use [5] | Medium | 5 | `index.html`, `app.js`, `app.css`; routes `/login`, `/register`, `/dashboard`, `/courses`, `/assignments`, `/grading`, `/gradebook`, `/admin`. |

---

## Epic 5. Security (JWT, roles, method security)

| Type | Summary | Priority | SP | Description / Definition of Done |
|---|---|---|---|---|
| Story | Username/password authentication with JWT [5] | Highest | 5 | `POST /api/v1/auth/login` → `accessToken`, `tokenType=Bearer`, `expiresIn=900`. HS256, issuer `quanta`, 15-minute lifetime. Same 401 for bad username and bad password. |
| Story | STUDENT / TEACHER / ADMIN roles and access rules [5] | Highest | 5 | `SecurityConfig`: stateless, CSRF off, `denyAll` as the last rule; `/api/v1/admin/**` ADMIN only; approve restricted to TEACHER/ADMIN. |
| Task | Block approve action for STUDENT (locked action) [2] | High | 2 | Student gets 403, teacher succeeds; covered by `SecurityRulesTest`. |
| Task | Method-level security with `@PreAuthorize` [2] | High | 2 | `MethodSecurityConfig` plus per-service annotations (`AssignmentService`, `AdminService`, ...). |
| Task | Password hashing (PBKDF2/BCrypt) [1] | High | 1 | Random salt per password, no plaintext storage. |
| Task | Self-service student registration + email verification [3] | Medium | 3 | `POST /auth/register` (unverified STUDENT), `/auth/verify-email`, `/auth/resend-verification`; 60 s resend cooldown, 10 min code TTL. |
| Task | 401/403 handlers returning `code/message/correlationId` [2] | Medium | 2 | `ApiAuthenticationEntryPoint`, `ApiAccessDeniedHandler`. |
| Task | Secrets and configuration [1] | High | 1 | `app.jwt.secret` ≥ 32 chars in dev; prod reads `CSS_JWT_SECRET` with no default. |
| Task | Tests for no hardcoded URLs / localhost in frontend [1] | Low | 1 | `NoHardcodedUrlTest`, `NoLocalhostInFrontendTest`. |

---

## Epic 6. Notifications and downstream integration

| Type | Summary | Priority | SP | Description / Definition of Done |
|---|---|---|---|---|
| Story | Notify an external system on status change [5] | High | 5 | `DownstreamEndpoint`/`DownstreamAssignmentNotifier`: a single `POST /notifications` with `assignmentId` and `status`, sent after the transaction commits. |
| Task | Timeouts and resilience for the downstream call [2] | High | 2 | `CSS_DOWNSTREAM_TIMEOUT` (2 s default); timeouts/4xx/5xx are logged, the commit is not rolled back, no retries. |
| Story | In-app notifications for users [3] | Medium | 3 | `notification` table, `GET /api/v1/notifications`, `POST /api/v1/notifications/read`. |
| Task | Integration tests for notifications [3] | Medium | 3 | `DownstreamNotificationTest` (payload, single POST, 503/422, persisted status), `DownstreamAssignmentNotifierTest`, `DownstreamEndpointDisabledTest`. |

---

## Epic 7. Administration

| Type | Summary | Priority | SP | Description / Definition of Done |
|---|---|---|---|---|
| Story | User management (list, create, block, unblock) [5] | High | 5 | `/api/v1/admin/users`; a blocked user cannot sign in (`401 UNAUTHENTICATED`). |
| Task | Role assignment + self-account protection [2] | High | 2 | Admin cannot block or change the role of their own account (`CannotModifySelf` → 409). |
| Story | Course management for admins (list, assign teacher, delete) [3] | Medium | 3 | `/api/v1/admin/courses`, `PUT /{id}/teacher`, `DELETE /{id}`. |
| Story | Platform statistics [2] | Medium | 2 | `/api/v1/admin/stats`: aggregate counts for users by role, blocked users, courses, assignments, enrollments, submissions, notifications. |
| Task | View system logs [2] | Low | 2 | In-memory ring buffer via a Logback appender (INFO+), `GET /api/v1/admin/logs?limit=`. |
| Task | Admin bootstrap in production [1] | Medium | 1 | Create the admin from `ADMIN_USERNAME`/`ADMIN_PASSWORD` on startup; dev account `admin/admin123`. |

---

## Epic 8. Docker, CI/CD and environments

| Type | Summary | Priority | SP | Description / Definition of Done |
|---|---|---|---|---|
| Task | Dockerfile (multi-stage, non-root, Java 21) [2] | High | 2 | Image built from `project/`. |
| Task | docker-compose: app + postgres + mailpit [3] | High | 3 | prod profile, healthcheck (liveness), named volumes `pgdata` and `uploads`, `.env` from `.env.example`. |
| Task | GitHub Actions CI: `mvn verify` [2] | High | 2 | On push to main and on PRs, Java 21 with Maven cache. |
| Task | Publish image to GHCR after CI on main [2] | Medium | 2 | Tags `latest` and `${sha}`; manual update via `docker compose pull`. |
| Task | dev / prod profiles [2] | High | 2 | dev: local DB `localhost:5432/css` with demo data; prod: everything from env (`CSS_DB_URL`, `CSS_DB_USER`, `CSS_DB_PASSWORD`, `CSS_JWT_SECRET`, `CSS_DOWNSTREAM_URL`). |
| Task | Health / readiness / liveness and Prometheus [2] | Medium | 2 | `/actuator/health` (liveness/readiness groups), `/actuator/info`, `/actuator/prometheus`. |
| Task | Local PostgreSQL setup guide (Windows) [1] | Low | 1 | README: role `css`, database `css`, troubleshooting of common connection errors. |
| Task | Remove Watchtower and document manual image updates [1] | Low | 1 | CHANGELOG entry and README instructions. |

---

## Epic 9. CLI menu and demo data

| Type | Summary | Priority | SP | Description / Definition of Done |
|---|---|---|---|---|
| Story | Interactive terminal menu [3] | Low | 3 | `--app.cli.enabled=true`: create assignment, show all, find by key, change status with rule checks, exit. |
| Task | Role restrictions in the CLI menu [2] | Low | 2 | STUDENT may only move to SUBMITTED; TEACHER may move to CHECKED/APPROVED. |
| Task | Demo data for the dev profile [2] | Medium | 2 | `UserSeeder`/`DevDemoData`: `teacher/teacher123`, `student/student123`, course with invite code `DEMO-2026`, assignments `HW-DEMO-SUBMIT` and `HW-DEMO-APPROVE`. |

---

## Epic 10. Testing and quality

| Type | Summary | Priority | SP | Description / Definition of Done |
|---|---|---|---|---|
| Task | API integration tests with Testcontainers PostgreSQL [5] | High | 5 | `AssignmentApiTest`, `AuthApiTest`, `SubmissionApiTest`, `CourseMaterialApiTest`, `AdminControllerTest`. |
| Task | Service and transaction tests [3] | High | 3 | `AssignmentServiceTest`, `AssignmentTransactionTest`, `TokenServiceTest`, `AdminBootstrapTest`. |
| Task | Status-to-DB mapping tests [1] | Medium | 1 | `AssignmentStatusMappingTest`. |
| Task | Actuator and configuration tests [2] | Low | 2 | `ActuatorTest`, `DownstreamPropertiesTest`, `PostgresTestConfig`. |

---

## How to import into Jira

**Option 1 — CSV import (fast):**
1. Jira → *Issues* → *Import issues from CSV*.
2. Columns: `Issue Type, Summary, Description, Priority, Story Points, Epic Name`.
3. `Issue Type` values are the ones in the tables (`Task`, `Story`, `Epic`); `Epic Name` is the epic heading.
4. Enable *Map field values* and map `Story Points` to your numeric field.

**Option 2 — manually:** create the 10 epics from the headings, then add the issues from each table.

**Suggested sprint sequence:**
1. Sprint 1 — Epics 1, 2, 3 (domain, database, services).
2. Sprint 2 — Epics 4, 5 (API, security).
3. Sprint 3 — Epics 6, 7 (notifications, admin).
4. Sprint 4 — Epics 8, 9 (DevOps, CLI); Epic 10 tests grow continuously.
