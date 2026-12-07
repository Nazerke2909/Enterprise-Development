package com.example.homework.handler;

import com.example.homework.TestTokens;
import com.example.homework.config.Application;
import com.example.homework.config.PostgresTestConfig;
import com.example.homework.domain.Role;
import com.example.homework.persistence.AppUserEntity;
import com.example.homework.persistence.CourseEntity;
import com.example.homework.persistence.CourseMaterialRepository;
import com.example.homework.persistence.CourseRepository;
import com.example.homework.persistence.EnrollmentRepository;
import com.example.homework.persistence.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.nio.charset.StandardCharsets;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(classes = Application.class, properties = "app.storage.dir=target/test-materials")
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Import(PostgresTestConfig.class)
class CourseMaterialApiTest {
    @Autowired
    MockMvc mvc;

    @Autowired
    CourseMaterialRepository materials;

    @Autowired
    CourseRepository courses;

    @Autowired
    EnrollmentRepository enrollments;

    @Autowired
    UserRepository users;

    private CourseEntity course;

    @BeforeEach
    void setUp() {
        materials.deleteAll();
        enrollments.deleteAll();
        courses.deleteAll();
        users.deleteAll();

        UUID teacherId = UUID.randomUUID();
        users.saveAndFlush(new AppUserEntity(teacherId, "tom", "hash", Role.TEACHER));
        users.saveAndFlush(new AppUserEntity(UUID.randomUUID(), "sam", "hash", Role.STUDENT));

        course = courses.saveAndFlush(new CourseEntity(
                UUID.randomUUID(), "Tom's course", null, "TOM-MATERIALS", teacherId, teacherId));
    }

    @Test
    void teacherUploadsMaterialAndStudentDownloadsTheSameBytes() throws Exception {
        byte[] contents = "lecture notes".getBytes(StandardCharsets.UTF_8);
        MockMultipartFile file = new MockMultipartFile(
                "file", "notes.txt", MediaType.TEXT_PLAIN_VALUE, contents);

        String created = mvc.perform(multipart("/api/v1/courses/{courseId}/materials", course.getId())
                        .file(file).with(TestTokens.teacher()))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        String materialId = com.fasterxml.jackson.databind.json.JsonMapper.builder().build()
                .readTree(created).get("id").asText();

        mvc.perform(get("/api/v1/courses/{courseId}/materials/{materialId}/file",
                        course.getId(), materialId).with(TestTokens.student()))
                .andExpect(status().isOk())
                .andExpect(content().bytes(contents))
                .andExpect(header().string("Content-Disposition",
                        org.hamcrest.Matchers.containsString("notes.txt")));
    }

    @Test
    void unknownMaterialIs404() throws Exception {
        mvc.perform(get("/api/v1/courses/{courseId}/materials/{materialId}/file",
                        course.getId(), UUID.randomUUID()).with(TestTokens.student()))
                .andExpect(status().isNotFound());
    }

    @Test
    void materialOfAnotherCourseIs404() throws Exception {
        byte[] contents = "other".getBytes(StandardCharsets.UTF_8);
        MockMultipartFile file = new MockMultipartFile(
                "file", "other.txt", MediaType.TEXT_PLAIN_VALUE, contents);
        String created = mvc.perform(multipart("/api/v1/courses/{courseId}/materials", course.getId())
                        .file(file).with(TestTokens.teacher()))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        String materialId = com.fasterxml.jackson.databind.json.JsonMapper.builder().build()
                .readTree(created).get("id").asText();

        mvc.perform(get("/api/v1/courses/{courseId}/materials/{materialId}/file",
                        UUID.randomUUID(), materialId).with(TestTokens.student()))
                .andExpect(status().isNotFound());
    }
}
