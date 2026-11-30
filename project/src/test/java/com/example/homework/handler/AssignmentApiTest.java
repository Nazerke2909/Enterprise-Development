package com.example.homework.handler;

import com.example.homework.TestTokens;
import com.example.homework.config.Application;
import com.example.homework.config.PostgresTestConfig;
import com.example.homework.domain.Role;
import com.example.homework.persistence.AppUserEntity;
import com.example.homework.persistence.AssignmentRepository;
import com.example.homework.persistence.CourseEntity;
import com.example.homework.persistence.CourseRepository;
import com.example.homework.persistence.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(classes = Application.class)
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Import(PostgresTestConfig.class)
class AssignmentApiTest {
    private static final String URL = "/api/v1/assignments";

    @Autowired
    MockMvc mvc;

    @Autowired
    AssignmentRepository assignments;

    @Autowired
    CourseRepository courses;

    @Autowired
    UserRepository users;

    private UUID courseId;

    @BeforeEach
    void clean() {
        assignments.deleteAll();
        courses.deleteAll();
        users.deleteAll();
        UUID teacherId = UUID.randomUUID();
        users.saveAndFlush(new AppUserEntity(teacherId, "tom", "hash", Role.TEACHER));
        courseId = UUID.randomUUID();
        courses.saveAndFlush(new CourseEntity(
                courseId, "Tom's course", null, "TOM-COURSE", teacherId, teacherId));
    }

    private String body(String key, String title, String description) {
        return "{\"businessKey\":\"" + key + "\",\"title\":\"" + title + "\",\"courseId\":\"" +
                courseId + "\",\"description\":\"" + description + "\"}";
    }

    @Test
    void assignedTeacherCreatesAssignmentWithDescriptionAndDuplicateKeyIs409() throws Exception {
        mvc.perform(post(URL).with(TestTokens.teacher())
                        .contentType(MediaType.APPLICATION_JSON).content(body("HW-API-1", "Essay", "Read chapter 1")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.description").value("Read chapter 1"));

        mvc.perform(post(URL).with(TestTokens.teacher())
                        .contentType(MediaType.APPLICATION_JSON).content(body("HW-API-1", "Essay", "Read chapter 1")))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("DUPLICATE"));

        assertEquals(1, assignments.countByBusinessKey("HW-API-1"));
    }

    @Test
    void assignedTeacherCanCreateAssignmentWithDeadline() throws Exception {
        mvc.perform(post(URL).with(TestTokens.teacher())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"businessKey\":\"HW-DEADLINE-1\",\"title\":\"Essay\",\"courseId\":\"" +
                                courseId + "\",\"deadline\":\"2027-01-15T12:30:00Z\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.deadline").value("2027-01-15T12:30:00Z"));
    }

    @Test
    void anonymousCreateIs401AndNothingIsStored() throws Exception {
        mvc.perform(post(URL)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body("HW-API-1", "Essay", "Read chapter 1")))
                .andExpect(status().isUnauthorized());

        assertEquals(0, assignments.countByBusinessKey("HW-API-1"));
    }

    @Test
    void studentCannotCreateAssignment() throws Exception {
        mvc.perform(post(URL).with(TestTokens.student())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body("HW-API-1", "Essay", "Read chapter 1")))
                .andExpect(status().isForbidden());

        assertEquals(0, assignments.countByBusinessKey("HW-API-1"));
    }

    @Test
    void teacherCannotCreateAssignmentWithoutAnAssignedCourse() throws Exception {
        mvc.perform(post(URL).with(TestTokens.teacher())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"businessKey\":\"HW-API-1\",\"title\":\"Essay\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void teacherCannotCreateAssignmentForAnotherTeachersCourse() throws Exception {
        UUID otherTeacherId = UUID.randomUUID();
        users.saveAndFlush(new AppUserEntity(otherTeacherId, "jane", "hash", Role.TEACHER));
        UUID otherCourseId = UUID.randomUUID();
        courses.saveAndFlush(new CourseEntity(
                otherCourseId, "Jane's course", null, "JANE-COURSE", otherTeacherId, otherTeacherId));

        mvc.perform(post(URL).with(TestTokens.teacher())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"businessKey\":\"HW-API-1\",\"title\":\"Essay\",\"courseId\":\"" +
                                otherCourseId + "\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void openApiListsTheContractWithoutToken() throws Exception {
        mvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paths['/api/v1/assignments'].post.responses['201']").exists())
                .andExpect(jsonPath("$.paths['/api/v1/assignments'].post.responses['400']").exists())
                .andExpect(jsonPath("$.paths['/api/v1/assignments'].post.responses['403']").exists())
                .andExpect(jsonPath("$.paths['/api/v1/assignments'].post.responses['409']").exists())
                .andExpect(jsonPath("$.paths['/api/v1/assignments/{id}'].get.responses['200']").exists())
                .andExpect(jsonPath("$.paths['/api/v1/assignments/{id}'].get.responses['404']").exists())
                .andExpect(jsonPath("$.paths['/api/v1/assignments/{id}/approve'].post.responses['200']").exists())
                .andExpect(jsonPath("$.paths['/api/v1/assignments/{id}/approve'].post.responses['401']").exists())
                .andExpect(jsonPath("$.paths['/api/v1/assignments/{id}/approve'].post.responses['403']").exists())
                .andExpect(jsonPath("$.paths['/api/v1/auth/login'].post.responses['200']").exists())
                .andExpect(jsonPath("$.paths['/api/v1/auth/login'].post.responses['400']").exists())
                .andExpect(jsonPath("$.paths['/api/v1/auth/login'].post.responses['401']").exists())
                .andExpect(jsonPath("$.paths['/api/me'].get.responses['200']").exists())
                .andExpect(jsonPath("$.paths['/api/me'].get.responses['401']").exists());
    }

    @Test
    void swaggerUiOpensWithoutToken() throws Exception {
        mvc.perform(get("/swagger-ui/index.html"))
                .andExpect(status().isOk());
    }
}