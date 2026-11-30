package com.example.homework.handler;

import com.example.homework.config.AssignmentService;
import com.example.homework.config.Application;
import com.example.homework.config.PostgresTestConfig;
import com.example.homework.domain.AssignmentStatus;
import com.example.homework.domain.Role;
import com.example.homework.persistence.AssignmentEntity;
import com.example.homework.persistence.AssignmentRepository;
import com.example.homework.persistence.AppUserEntity;
import com.example.homework.persistence.CourseEntity;
import com.example.homework.persistence.CourseRepository;
import com.example.homework.persistence.EmailVerificationRepository;
import com.example.homework.persistence.UserRepository;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.hamcrest.Matchers.hasSize;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(classes = com.example.homework.config.Application.class)
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Import(PostgresTestConfig.class)
class AuthApiTest {
    private static final String LOGIN = "/api/v1/auth/login";
    private static final String URL = "/api/v1/assignments";
    private static final String BUSINESS_KEY = "HW-AUTH-1";

    @Autowired
    MockMvc mvc;

    @Autowired
    AssignmentRepository assignments;

    @Autowired
    CourseRepository courses;

    @Autowired
    AssignmentService service;

    @Autowired
    UserRepository users;

    @Autowired
    EmailVerificationRepository emailVerifications;

    @Autowired
    PasswordEncoder passwordEncoder;

    @BeforeEach
    void clean() {
        assignments.deleteAll();
        courses.deleteAll();
        emailVerifications.deleteAll();
        users.deleteAll();
        users.save(new AppUserEntity(UUID.randomUUID(), "teacher",
                passwordEncoder.encode("teacher123"), Role.TEACHER));
        users.save(new AppUserEntity(UUID.randomUUID(), "student",
                passwordEncoder.encode("student123"), Role.STUDENT));
        users.save(new AppUserEntity(UUID.randomUUID(), "admin",
                passwordEncoder.encode("admin123"), Role.ADMIN));
    }

    private String login(String user, String password) throws Exception {
        String json = mvc.perform(post(LOGIN).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"" + user + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(json, "$.accessToken");
    }

    @Test
    void loginReturnsBearerTokenFor900Seconds() throws Exception {
        mvc.perform(post(LOGIN).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"teacher\",\"password\":\"teacher123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.expiresIn").value(900));
    }

    @Test
    void studentRegistrationRequiresEmailVerificationBeforeLogin() throws Exception {
        mvc.perform(post("/api/v1/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"student@example.com\",\"password\":\"secret123\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value("student@example.com"))
                .andExpect(jsonPath("$.message").value("verification code sent; confirm email before login"));

        mvc.perform(post(LOGIN).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"student@example.com\",\"password\":\"secret123\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHENTICATED"));
    }

    @Test
    void unknownUserAndWrongPasswordGiveTheSame401() throws Exception {
        mvc.perform(post(LOGIN).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"nobody\",\"password\":\"x\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHENTICATED"))
                .andExpect(jsonPath("$.message").value("bad username or password"));

        mvc.perform(post(LOGIN).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"teacher\",\"password\":\"wrong\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("UNAUTHENTICATED"))
                .andExpect(jsonPath("$.message").value("bad username or password"));
    }

    @Test
    void blankPasswordIs400() throws Exception {
        mvc.perform(post(LOGIN).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"teacher\",\"password\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION"))
                .andExpect(jsonPath("$.message").value("password must not be blank"));
    }

    @Test
    void garbageTokenIs401() throws Exception {
        mvc.perform(get("/api/me").header("Authorization", "Bearer not.a.jwt"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("valid token required"));
    }

    @Test
    void meShowsUsernameFromRealToken() throws Exception {
        String token = login("student", "student123");
        mvc.perform(get("/api/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("student"))
                .andExpect(jsonPath("$.authorities[0]").value("ROLE_STUDENT"));
    }

    @Test
    void adminTokenCanAccessMe() throws Exception {
        String token = login("admin", "admin123");
        mvc.perform(get("/api/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("admin"))
                .andExpect(jsonPath("$.authorities[0]").value("ROLE_ADMIN"));
    }

    @Test
    void adminCanCreateUserWithSelectedRole() throws Exception {
        String admin = login("admin", "admin123");
        mvc.perform(post("/api/v1/admin/users").header("Authorization", "Bearer " + admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"newteacher\",\"password\":\"secret123\",\"role\":\"TEACHER\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.username").value("newteacher"))
                .andExpect(jsonPath("$.role").value("TEACHER"))
                .andExpect(jsonPath("$.password").doesNotExist());

        String teacher = login("newteacher", "secret123");
        mvc.perform(get("/api/me").header("Authorization", "Bearer " + teacher))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.authorities[0]").value("ROLE_TEACHER"));
    }

    @Test
    void adminCanAssignAndUnassignCourseTeacher() throws Exception {
        String admin = login("admin", "admin123");
        String created = mvc.perform(post("/api/v1/courses").header("Authorization", "Bearer " + admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Algebra\",\"description\":\"Introductory course\"}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        UUID courseId = UUID.fromString(JsonPath.read(created, "$.id"));
        UUID teacherId = users.findByUsername("teacher").orElseThrow().getId();
        UUID studentId = users.findByUsername("student").orElseThrow().getId();

        mvc.perform(put("/api/v1/admin/courses/" + courseId + "/teacher")
                        .header("Authorization", "Bearer " + admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"teacherId\":\"" + studentId + "\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_COURSE_TEACHER"));

        mvc.perform(put("/api/v1/admin/courses/" + courseId + "/teacher")
                        .header("Authorization", "Bearer " + admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"teacherId\":\"" + teacherId + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.teacherId").value(teacherId.toString()));

        mvc.perform(post("/api/v1/admin/users/" + teacherId + "/role")
                        .header("Authorization", "Bearer " + admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"role\":\"STUDENT\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("TEACHER_ASSIGNED_TO_COURSES"));

        mvc.perform(put("/api/v1/admin/courses/" + courseId + "/teacher")
                        .header("Authorization", "Bearer " + admin)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"teacherId\":null}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.teacherId").value(nullValue()));
    }

    @Test
    void teacherListsOnlyCoursesAssignedToThem() throws Exception {
        UUID teacherId = users.findByUsername("teacher").orElseThrow().getId();
        UUID assignedCourseId = UUID.randomUUID();
        courses.saveAndFlush(new CourseEntity(
                assignedCourseId, "Assigned course", null, "ASSIGNED-COURSE", teacherId, teacherId));

        UUID otherTeacherId = UUID.randomUUID();
        users.saveAndFlush(new AppUserEntity(otherTeacherId, "otherteacher", "hash", Role.TEACHER));
        courses.saveAndFlush(new CourseEntity(
                UUID.randomUUID(), "Other course", null, "OTHER-COURSE", otherTeacherId, otherTeacherId));

        String teacher = login("teacher", "teacher123");
        mvc.perform(get("/api/v1/courses/teaching").header("Authorization", "Bearer " + teacher))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].id").value(assignedCourseId.toString()));
    }

    @Test
    void teacherCreatingCourseIsAssignedToIt() throws Exception {
        UUID teacherId = users.findByUsername("teacher").orElseThrow().getId();
        String teacher = login("teacher", "teacher123");

        mvc.perform(post("/api/v1/courses").header("Authorization", "Bearer " + teacher)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Teacher course\",\"description\":\"Course details\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.teacherId").value(teacherId.toString()));
    }

    @Test
    void juniorGets403RowStaysSeniorGets409ThenSuccess() throws Exception {
        String teacher = login("teacher", "teacher123");
        String student = login("student", "student123");
        String created = mvc.perform(post(URL).header("Authorization", "Bearer " + login("admin", "admin123"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"businessKey\":\"" + BUSINESS_KEY + "\",\"title\":\"Essay\"}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        String id = JsonPath.read(created, "$.id");

        mvc.perform(post(URL + "/" + id + "/approve").header("Authorization", "Bearer " + student))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"))
                .andExpect(jsonPath("$.message").value("not allowed for your role"));
        assertEquals(AssignmentStatus.ASSIGNED,
                assignments.findByBusinessKey(BUSINESS_KEY).orElseThrow().getStatus());

        mvc.perform(post(URL + "/" + id + "/approve").header("Authorization", "Bearer " + teacher))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("FORBIDDEN_TRANSITION"));
        assertEquals(AssignmentStatus.ASSIGNED,
                assignments.findByBusinessKey(BUSINESS_KEY).orElseThrow().getStatus());

        AssignmentEntity row = assignments.findByBusinessKey(BUSINESS_KEY).orElseThrow();
        row.changeStatus(AssignmentStatus.CHECKED);
        assignments.save(row);
        mvc.perform(post(URL + "/" + id + "/approve").header("Authorization", "Bearer " + teacher))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"));
    }

    @Test
    @WithMockUser(roles = "STUDENT")
    void methodSecurityBlocksJuniorEvenWithoutTheUrlRule() {
        assertThrows(AccessDeniedException.class, () -> service.approve(UUID.randomUUID(), "student"));
    }
}
