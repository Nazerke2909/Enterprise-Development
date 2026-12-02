# Product

[![CI](https://github.com/Nazerke2909/Enterprise-Development/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Nazerke2909/Enterprise-Development/actions/workflows/ci.yml)

[Changelog](CHANGELOG.md)

This project is a simple web-based system for managing homework assignments.
It allows teachers and students to follow the progress of an assignment from
the moment it is assigned until it is finally approved.

# Core item

The main entity of this project is an **Assignment**.
Each assignment has a unique identifier and a status that shows its current
stage in the homework process.

# Status table

| From | To | Allowed? | Business reason |
|------|----|----------|-----------------|
| ASSIGNED | SUBMITTED | Yes | The student submits the assigned homework. |
| SUBMITTED | CHECKED | Yes | The teacher checks the submitted homework. |
| CHECKED | ASSIGNED | No | A checked assignment cannot return directly to the initial state. |
| APPROVED | SUBMITTED | No | An approved assignment is already completed and cannot be submitted again. |

# Forbidden transitions

## CHECKED → ASSIGNED

This transition is not allowed because the assignment has already been checked.
Sending it back to the **ASSIGNED** state would break the normal order of the
homework process.

## APPROVED → SUBMITTED

This transition is also not allowed because an approved assignment is already
finished. Once it is approved, it cannot be submitted again.

# Rules

The transition logic lives in small `Rule` implementations (plain Java, no Spring).
`RuleChain` runs them in order and stops at the first failure.

| Rule | Enforces | Status table rows |
|------|----------|-------------------|
| ApprovedIsFinalRule | Stop-factor: an approved assignment is finished | APPROVED → SUBMITTED (No) |
| TransitionRule | Only the listed transitions are allowed | ASSIGNED → SUBMITTED, SUBMITTED → CHECKED, CHECKED → APPROVED (Yes); CHECKED → ASSIGNED (No) |

# Architecture
```mermaid
flowchart TD
    dto["<b>dto</b><br/>(JSON later)"]
    client["<b>client</b><br/>(HTTP later)"]
    handler["<b>handler</b><br/>(HTTP week 9)"]

    subgraph config["config"]
        direction TB
        app["Application"]
        service["AssignmentService<br/>(@Service)"]
    end

    subgraph domain["domain (no Spring)"]
        direction TB
        id["AssignmentId"]
        status["AssignmentStatus"]
        policy["AssignmentPolicy"]
        chain["RuleChain"]
        rule["Rule"]
        transition["TransitionRule"]
        approved["ApprovedIsFinalRule"]

        chain -->|runs| rule
        transition -.->|implements| rule
        approved -.->|implements| rule
    end

    dto --> domain
    client --> domain
    handler --> domain
    app --> service
    service -->|injects| rule
```
Arrows point inward, and `domain` never imports `org.springframework`.

# Database (JPA + Flyway)

PostgreSQL only. The development URL is
`jdbc:postgresql://localhost:5432/css`, user `css`, password `css`.
The schema is owned by Flyway: migrations live in
`project/src/main/resources/db/migration` (`V1__create_assignment.sql`) and
run on application start.
Hibernate only validates the schema (`spring.jpa.hibernate.ddl
auto=validate`), it never changes it. To change the table, add a new
`V2__...sql`, never edit an applied migration.
A database created earlier from the old `schema.sql` is baselined at version 1
automatically (`baseline-on-migrate`).

| Column | Meaning |
|--------|---------|
| `id` | surrogate key, `AssignmentId.newId()` |
| `business_key` | human number such as `HW-1042`, `UNIQUE NOT NULL` |
| `status` | text, `CHECK` in `ASSIGNED, SUBMITTED, CHECKED, APPROVED` |
| `title` | text, `NOT NULL` |

Packages: `domain` (no JPA, no Spring), `persistence`
(`AssignmentEntity`, `AssignmentRepository` as Spring Data JPA,
`AssignmentStatusConverter`, `AssignmentRecord` read model),
`config` (`AssignmentService` with `@Transactional`).
A duplicate `business_key` becomes `DuplicateAssignment` (unchecked, in `domain`).

# Run

| Profile | How | Database |
|---|---|---|
| dev (default) | `mvn spring-boot:run` | `http://localhost:8080`, database `localhost:5432/css` |
| prod | `SPRING_PROFILES_ACTIVE=prod` + `CSS_DB_URL`, `CSS_DB_USER`, `CSS_DB_PASSWORD`, `CSS_JWT_SECRET`, `CSS_DOWNSTREAM_URL` (`CSS_DOWNSTREAM_TIMEOUT` optional) | from env |

API: `POST /api/v1/assignments`, `GET /api/v1/assignments/{id}`.

## Downstream notifications

After an assignment status change commits, the application sends one
`POST /notifications` request to `CSS_DOWNSTREAM_URL`. The JSON body contains
`assignmentId` and `status`. The connect and read timeouts both use
`CSS_DOWNSTREAM_TIMEOUT` (2 seconds by default).

This notification is a side effect: a timeout, HTTP 429/5xx, or another 4xx
does not undo the committed status or change the successful application
response. The failure is logged and the request is not retried. Invalid or
duplicate status transitions do not trigger another notification.

## Docker Compose

Copy `.env.example` to `.env` and set local credentials, then start the services:

```powershell
Copy-Item .env.example .env
docker compose --profile mailpit up -d
docker compose ps
```

The app image is pulled from GHCR and is available at `http://localhost:8082`.
Mailpit's web interface is at `http://localhost:8025`, and its SMTP port is at
`localhost:1025`. PostgreSQL data and uploaded files are stored in the `pgdata`
and `uploads` named volumes and survive `docker compose down`;
`docker compose down -v` removes both volumes.
The app runs as a non-root user and its health status is reported by
`docker compose ps`.

To build and run the local image instead of pulling it from GHCR:

```powershell
docker compose pull postgres
docker build -t quanta:local .\project
$env:APP_IMAGE = "quanta:local"
docker compose up -d --pull never app
docker compose ps app
docker inspect --format '{{.State.Health.Status}}' quanta-app
```

Wait for the health check to finish; the final command should print `healthy`.
To return to the GHCR image in the same PowerShell session, clear the override:

```powershell
Remove-Item Env:APP_IMAGE -ErrorAction SilentlyContinue
docker compose pull app
docker compose up -d app
```

The workflow builds and publishes the app image to GHCR after CI passes on
`main`. To update the app on this computer, first make sure Docker Desktop is
running and log in to GHCR if the package is private:

```powershell
docker login ghcr.io -u YOUR_GITHUB_USERNAME
```

When prompted for a password, enter a GitHub token with package read access.
Then, from the repository root, pull and restart the app:

```powershell
docker compose pull app
docker compose up -d app
docker compose ps
```

No SSH server or automatic deployment is required. The image is published by
CI only from `main`, so merge changes there before pulling the new image.

# Student features

The **STUDENT** role can do everything below (all endpoints are under `/api/v1` and require a
bearer token unless stated).

| Feature | Endpoint |
|---------|----------|
| Регистрация (self-service) | `POST /api/v1/auth/register` (public) — creates an unverified STUDENT |
| Подтверждение email | `POST /api/v1/auth/verify-email` `{ "email": "...", "code": "123456" }` |
| Повторная отправка кода | `POST /api/v1/auth/resend-verification` `{ "email": "..." }` |
| Авторизация | `POST /api/v1/auth/login` (public) |
| Просмотр доступных курсов | `GET /api/v1/courses` (with `enrolled` flag), `GET /api/v1/courses/{id}` |
| Мои курсы | `GET /api/v1/courses/mine` |
| Запись на курс по коду | `POST /api/v1/courses/enroll` `{ "inviteCode": "..." }` |
| Просмотр домашних заданий | `GET /api/v1/assignments`, `GET /api/v1/assignments/{id}` |
| Просмотр дедлайнов | `deadline` field on each assignment response |
| Загрузка файла с ДЗ | `POST /api/v1/assignments/{id}/submissions/file` (multipart, field `file`) |
| Отправка текстового ответа | `POST /api/v1/assignments/{id}/submissions` `{ "textAnswer": "..." }` |
| Редактирование до дедлайна | `PUT /api/v1/assignments/{id}/submissions/{submissionId}` (fails after deadline → 409) |
| Просмотр статуса задания | `status` field (ASSIGNED → SUBMITTED → CHECKED → APPROVED) |
| История отправок | `GET /api/v1/assignments/{id}/submissions` |
| Просмотр оценок | `GET /api/v1/assignments/{id}/submissions/{submissionId}/feedback` |
| Комментарии преподавателя | same `feedback` endpoint (`comment` + `grade`) |
| Уведомления | `GET /api/v1/notifications`, `POST /api/v1/notifications/read` |

Teacher/admin endpoints for the same flow: `POST /api/v1/courses` (create course, generates an
invitation code), `GET /api/v1/assignments/{id}/submissions/all` (all students),
`POST /api/v1/assignments/{id}/submissions/{submissionId}/feedback` (grade + comment, notifies the
student and moves SUBMITTED → CHECKED).

Rules enforced by the service:
- A student must be **enrolled** in the assignment's course (unless the assignment has no course).
- Submit / upload / edit are rejected **after the deadline** (`DEADLINE_EXCEEDED`, HTTP 409).
- The first submission moves the assignment ASSIGNED → SUBMITTED.
- Uploaded files are stored under `app.storage.dir` (default `uploads/<assignmentId>/`).

Dev demo data now also seeds the course with invitation code `DEMO-2026` and an open homework
`HW-DEMO-SUBMIT`, so a logged-in `student` can enroll and submit straight from the page.

# Teacher features

The **TEACHER** role (and **ADMIN**) can manage courses, assignments and grading. Method-level
`@PreAuthorize("hasAnyRole('TEACHER','ADMIN')")` enforces the role per endpoint; students get `403`.

| Feature | Endpoint |
|---------|----------|
| Создание курса | `POST /api/v1/courses` (generates an invite code) |
| Редактирование курса | `PUT /api/v1/courses/{id}` `{ "title": "...", "description": "..." }` |
| Добавление студента (по username) | `POST /api/v1/courses/{id}/students` `{ "username": "..." }` |
| Список студентов курса | `GET /api/v1/courses/{id}/students` |
| Загрузка материалов курса | `POST /api/v1/courses/{id}/materials` (multipart, field `file`) |
| Список материалов / удаление | `GET /api/v1/courses/{id}/materials`, `DELETE /api/v1/courses/{id}/materials/{materialId}` |
| Создание ДЗ + дедлайн + макс. баллы | `POST /api/v1/assignments` (`courseId`, `deadline`, `maxPoints`) |
| Редактирование ДЗ (дедлайн/баллы/название) | `PUT /api/v1/assignments/{id}` `{ "deadline": "...", "maxPoints": 50 }` |
| Просмотр всех работ | `GET /api/v1/assignments/{id}/submissions/all` |
| Проверка и оценивание + комментарий | `POST /api/v1/assignments/{id}/submissions/{submissionId}/feedback` |
| Возврат на исправление | `POST /api/v1/assignments/{id}/submissions/{submissionId}/return` `{ "comment": "..." }` |
| Просмотр успеваемости (gradebook) | `GET /api/v1/courses/{id}/gradebook` |
| Экспорт оценок (CSV) | `GET /api/v1/courses/{id}/gradebook/export` |

Additional rules for grading:
- A grade may not exceed the assignment's `maxPoints` (if set) — otherwise `400 VALIDATION`.
- Grading a SUBMITTED work moves it to CHECKED and notifies the student.
- "Return for revision" records `returned = true` on the feedback (clears the grade), keeps the
  status machine intact, and notifies the student with the teacher's comment.
- Uploaded course materials are stored under `app.storage.dir/materials/<courseId>/`
  (default `uploads`), max upload size 25 MB.

# Admin features

The **ADMIN** role has full control over the platform. All endpoints live under
`/api/v1/admin/**` and are guarded twice: the security filter chain requires `ROLE_ADMIN`
(`requestMatchers("/api/v1/admin/**").hasRole(ADMIN)`) and every service method carries
`@PreAuthorize("hasRole('ADMIN')")`.

| Feature | Endpoint |
|---------|----------|
| Управление пользователями (список) | `GET /api/v1/admin/users` |
| Блокировка пользователей | `POST /api/v1/admin/users/{id}/block` |
| Разблокировка пользователей | `POST /api/v1/admin/users/{id}/unblock` |
| Назначение ролей | `POST /api/v1/admin/users/{id}/role` `{ "role": "TEACHER" }` |
| Управление курсами (все + удаление) | `GET /api/v1/admin/courses`, `DELETE /api/v1/admin/courses/{id}` |
| Просмотр статистики платформы | `GET /api/v1/admin/stats` |
| Просмотр системных логов | `GET /api/v1/admin/logs?limit=100` |

Rules:
- A **blocked** user cannot authenticate: the login fails with `401 UNAUTHENTICATED`
  (the account is marked disabled/locked in the `UserDetailsService`). The `blocked` flag is
  stored on `app_user` (`V12__add_blocked_to_app_user.sql`).
- An admin **cannot block or change the role of their own account** (`409 CANNOT_MODIFY_SELF`),
  which prevents accidental lock-out.
- Unknown user id → `404 NOT_FOUND`; invalid role value → `400 VALIDATION`.
- Statistics return aggregate counts only (users by role, blocked users, courses, assignments,
  enrollments, submissions, notifications) — no personal data.
- System logs are read from a bounded in-memory ring buffer (`InMemoryLogStore`) that captures
  the most recent INFO+ log events via a Logback appender.

On the dev profile an `admin / admin123` account is seeded. The admin UI appears in the web page
automatically once an admin signs in.

Swagger UI: `/swagger-ui.html`. Spec: `/v3/api-docs`. Health: `/actuator/health`.

## PostgreSQL setup on Windows

These steps are for a teammate setting up the project for the first time.
The password requested by `psql` is the password of the PostgreSQL role, not
the Windows password and not the application login password.

1. Install PostgreSQL and remember the password of the administrator role
   (usually `postgres`). During installation, leave the port as `5432`.
2. Open **Services** in Windows and start the PostgreSQL service. Its name
   usually looks like `postgresql-x64-...`. It must be running before starting
   the application.
3. Open **SQL Shell (psql)** from the PostgreSQL start menu, or open
   PowerShell if `psql` is in `PATH`. Connect as the administrator:

   ```powershell
   psql -U postgres -h localhost -p 5432 -W
   ```

   Enter the administrator password chosen during PostgreSQL installation.
   Nothing is displayed while typing a password; this is normal.
4. In the psql window, create the application role and database. These
   commands are safe to run again:

   ```sql
   DO $$
   BEGIN
       IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'css') THEN
           CREATE ROLE css LOGIN PASSWORD 'css';
       ELSE
           ALTER ROLE css WITH LOGIN PASSWORD 'css';
       END IF;
   END
   $$;

   SELECT 'CREATE DATABASE css OWNER css'
   WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'css')\gexec
   ```

   Exit psql with `\q`.
5. Verify the exact credentials used by the application:

   ```powershell
   psql -U css -d css -h localhost -p 5432 -W
   ```

   When prompted, enter `css`. If this succeeds, the database connection is
   ready. Do not run `cd` commands inside the psql window.
6. In a new PowerShell window, from the repository root, start the application:

   ```powershell
   cd ".\project"
   mvn spring-boot:run "-Dspring-boot.run.arguments=--app.cli.enabled=true"
   ```

   Flyway creates the tables automatically. No manual `CREATE TABLE` command
   is needed.

### PostgreSQL connection errors

- `psql is not recognized`: start **SQL Shell (psql)**, or add PostgreSQL's
  `bin` directory (for example `C:\Program Files\PostgreSQL\16\bin`) to
  `PATH`.
- `connection refused`: the PostgreSQL service is stopped, or PostgreSQL is
  listening on a different port. Check the service and use port `5432`.
- `password authentication failed for user "css"`: the role exists with a
  different password. Connect as `postgres` and run
  `ALTER ROLE css WITH PASSWORD 'css';`, then retry the verification command.
- `database "css" does not exist`: connect as `postgres` and run
  `CREATE DATABASE css OWNER css;`.
- `password authentication failed for user "postgres"`: use the administrator
  password created during PostgreSQL installation, or reset it in pgAdmin.

## Terminal menu

After starting PostgreSQL (the table is created by Flyway), run the
application with its
interactive English-language menu:

```powershell
cd ".\project"
mvn spring-boot:run "-Dspring-boot.run.arguments=--app.cli.enabled=true"
```

The menu allows you to:

1. create an assignment;
2. show all assignments;
3. find an assignment by key;
4. change the status while checking transition rules;
0. exit.

Creating an assignment and changing its status are saved in the `assignment` table.
The status values are `ASSIGNED`, `SUBMITTED`, `CHECKED`, and `APPROVED`.

### Login and roles

Start the menu with `mvn spring-boot:run "-Dspring-boot.run.arguments=--app.cli.enabled=true"`.

| Role | Create assignment | Show / find | Change status |
|------|-------------------|-------------|---------------|
| STUDENT | no | yes | only to SUBMITTED |
| TEACHER | yes | yes | only to CHECKED or APPROVED |

Registration in the menu creates a `STUDENT` only. Dev demo users are
`teacher / teacher123` and `student / student123`; production has no demo
users. Passwords are stored as PBKDF2-HMAC-SHA256 hashes with random salts.

# Security (Lab 5)

Roles: **STUDENT** (junior) and **TEACHER** (senior). Locked action: **approve** an assignment
(`POST /api/v1/assignments/{id}/approve`, CHECKED → APPROVED).

| Action | STUDENT (junior) | TEACHER (senior) | No token |
|--------|------------------|------------------|----------|
| POST /api/v1/auth/login | anyone | anyone | allowed |
| Create and read assignments (`/api/v1/assignments`, `/{id}`) | yes | yes | 401 |
| **Locked: POST /api/v1/assignments/{id}/approve** | **403** | yes | 401 |
| GET /api/me | yes | yes | 401 |
| GET /actuator/health | anyone | anyone | allowed |
| GET /actuator/info | yes | yes | 401 |
| GET /actuator/prometheus | yes | yes | 401 |
| Auth page `/`, `/index.html`, `/app.css`, `/app.js` | anyone | anyone | allowed |
| springdoc UI and /v3/api-docs/** | anyone | anyone | allowed |
| Anything else (env, heapdump, ...) | 403 | 403 | 401 |

How it works
- `POST /api/v1/auth/login` checks a BCrypt password and returns `accessToken`, `tokenType` (`Bearer`), `expiresIn` (`900`).
- Token: HS256, issuer `quanta`, lifetime 15 minutes, `roles` claim without the `ROLE_` prefix.
- Bad username and bad password give the same 401: `UNAUTHENTICATED` / `bad username or password`.
- Missing or bad token: 401 `valid token required`. Wrong role: 403 `FORBIDDEN` / `not allowed for your role`.
  Error body is always `code`, `message`, `correlationId`.
- Chain order is the table order; the locked verb is before `/api/v1/**`; the last rule is `denyAll`.
  CSRF is off, sessions are stateless, no form login, no HTTP Basic.
- The actor of `approve` is `Authentication.getName()`; the service method also has `@PreAuthorize("hasRole('TEACHER')")`.

Secrets
- `app.jwt.secret` (at least 32 characters) is in `application-dev.yaml`; prod reads `CSS_JWT_SECRET`, no default.
- Dev users (`teacher`, `student`) exist only on the `dev` profile, passwords are BCrypt-encoded in memory. No user table.

Auth page: run `mvn spring-boot:run` and open http://localhost:8080/
Dev-only accounts: `teacher / teacher123`, `student / student123`.
On the dev profile the row `HW-DEMO-APPROVE` (status CHECKED) is created at startup so the approve step can succeed.