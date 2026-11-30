package com.example.homework.handler;

import com.example.homework.TestTokens;
import com.example.homework.config.Application;
import com.example.homework.config.PostgresTestConfig;
import com.example.homework.domain.AssignmentStatus;
import com.example.homework.domain.Role;
import com.example.homework.persistence.AppUserEntity;
import com.example.homework.persistence.AssignmentEntity;
import com.example.homework.persistence.AssignmentRepository;
import com.example.homework.persistence.CourseEntity;
import com.example.homework.persistence.CourseRepository;
import com.example.homework.persistence.EnrollmentEntity;
import com.example.homework.persistence.EnrollmentRepository;
import com.example.homework.persistence.SubmissionRepository;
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
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(classes = Application.class, properties = "app.storage.dir=target/test-uploads")
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Import(PostgresTestConfig.class)
class SubmissionApiTest {
    @Autowired
    MockMvc mvc;

    @Autowired
    AssignmentRepository assignments;

    @Autowired
    CourseRepository courses;

    @Autowired
    EnrollmentRepository enrollments;

    @Autowired
    SubmissionRepository submissions;

    @Autowired
    UserRepository users;

    private UUID assignmentId;

    @BeforeEach
    void setUp() {
        submissions.deleteAll();
        assignments.deleteAll();
        enrollments.deleteAll();
        courses.deleteAll();
        users.deleteAll();

        UUID teacherId = UUID.randomUUID();
        UUID studentId = UUID.randomUUID();
        users.saveAndFlush(new AppUserEntity(teacherId, "tom", "hash", Role.TEACHER));
        users.saveAndFlush(new AppUserEntity(studentId, "sam", "hash", Role.STUDENT));

        UUID courseId = UUID.randomUUID();
        courses.saveAndFlush(new CourseEntity(
                courseId, "Tom's course", null, "TOM-SUBMISSIONS", teacherId, teacherId));
        enrollments.saveAndFlush(new EnrollmentEntity(UUID.randomUUID(), courseId, studentId));

        assignmentId = UUID.randomUUID();
        assignments.saveAndFlush(new AssignmentEntity(
                assignmentId, "HW-SUBMISSION-1", AssignmentStatus.ASSIGNED,
                "Upload a file", teacherId, courseId, null));
    }

    @Test
    void studentCanUploadFileAndAssignedTeacherCanSeeStudentAndDownloadIt() throws Exception {
        byte[] fileContents = "homework answer".getBytes(StandardCharsets.UTF_8);
        MockMultipartFile file = new MockMultipartFile(
                "file", "answer.txt", MediaType.TEXT_PLAIN_VALUE, fileContents);

        mvc.perform(multipart("/api/v1/assignments/{assignmentId}/submissions/file", assignmentId)
                        .file(file).with(TestTokens.student()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.fileName").value("answer.txt"));

        String response = mvc.perform(get(
                        "/api/v1/assignments/{assignmentId}/submissions/all", assignmentId)
                        .with(TestTokens.teacher()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].studentUsername").value("sam"))
                .andReturn().getResponse().getContentAsString();
        String submissionId = com.fasterxml.jackson.databind.json.JsonMapper.builder().build()
                .readTree(response).get(0).get("id").asText();

        mvc.perform(get("/api/v1/assignments/{assignmentId}/submissions/{submissionId}/file",
                        assignmentId, submissionId).with(TestTokens.teacher()))
                .andExpect(status().isOk())
                .andExpect(content().bytes(fileContents));
    }

    @Test
    void studentCannotListEveryoneElsesSubmissions() throws Exception {
        mvc.perform(get("/api/v1/assignments/{assignmentId}/submissions/all", assignmentId)
                        .with(TestTokens.student()))
                .andExpect(status().isForbidden());
    }
}
