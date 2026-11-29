package com.example.homework.handler;

import com.example.homework.TestTokens;
import com.example.homework.config.AdminService;
import com.example.homework.config.SecurityConfig;
import com.example.homework.domain.CannotModifySelf;
import com.example.homework.domain.Role;
import com.example.homework.domain.UserNotFound;
import com.example.homework.persistence.AppUserEntity;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.ContextConfiguration;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AdminController.class)
@ContextConfiguration(classes = {AdminController.class, ApiExceptionHandler.class, SecurityConfig.class})
@TestPropertySource(properties = {
        "app.jwt.secret=" + TestTokens.SECRET,
        "app.jwt.issuer=homework-control"})
class AdminControllerTest {

    @Autowired
    MockMvc mvc;

    @MockitoBean
    AdminService service;

    @MockitoBean
    JwtDecoder jwtDecoder;

    private static AppUserEntity user(UUID id, String username, Role role, boolean blocked) {
        AppUserEntity entity = new AppUserEntity(id, username, "x", role);
        entity.changeBlocked(blocked);
        return entity;
    }

    @Test
    void nonAdminCannotListUsers() throws Exception {
        mvc.perform(get("/api/v1/admin/users").with(TestTokens.student()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"));
        verifyNoInteractions(service);
    }

    @Test
    void unauthenticatedIs401() throws Exception {
        mvc.perform(get("/api/v1/admin/users"))
                .andExpect(status().isUnauthorized());
        verifyNoInteractions(service);
    }

    @Test
    void adminListsUsers() throws Exception {
        when(service.listUsers()).thenReturn(List.of(
                user(UUID.randomUUID(), "tom", Role.TEACHER, false)));

        mvc.perform(get("/api/v1/admin/users").with(TestTokens.admin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].username").value("tom"))
                .andExpect(jsonPath("$[0].role").value("TEACHER"))
                .andExpect(jsonPath("$[0].blocked").value(false));
    }

    @Test
    void adminBlocksUser() throws Exception {
        UUID id = UUID.randomUUID();
        when(service.blockUser(id, "admin"))
                .thenReturn(user(id, "tom", Role.TEACHER, true));

        mvc.perform(post("/api/v1/admin/users/" + id + "/block").with(TestTokens.admin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.blocked").value(true));

        verify(service).blockUser(id, "admin");
    }

    @Test
    void adminUnblocksUser() throws Exception {
        UUID id = UUID.randomUUID();
        when(service.unblockUser(id, "admin"))
                .thenReturn(user(id, "tom", Role.TEACHER, false));

        mvc.perform(post("/api/v1/admin/users/" + id + "/unblock").with(TestTokens.admin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.blocked").value(false));
    }

    @Test
    void blockSelfReturns409() throws Exception {
        UUID id = UUID.randomUUID();
        when(service.blockUser(id, "admin")).thenThrow(new CannotModifySelf("block"));

        mvc.perform(post("/api/v1/admin/users/" + id + "/block").with(TestTokens.admin()))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("CANNOT_MODIFY_SELF"));
    }

    @Test
    void blockUnknownUserReturns404() throws Exception {
        UUID id = UUID.randomUUID();
        when(service.blockUser(id, "admin")).thenThrow(new UserNotFound(id.toString()));

        mvc.perform(post("/api/v1/admin/users/" + id + "/block").with(TestTokens.admin()))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("NOT_FOUND"));
    }

    @Test
    void adminAssignsRole() throws Exception {
        UUID id = UUID.randomUUID();
        when(service.assignRole(eq(id), eq(Role.TEACHER), eq("admin")))
                .thenReturn(user(id, "sam", Role.TEACHER, false));

        mvc.perform(post("/api/v1/admin/users/" + id + "/role").with(TestTokens.admin())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"role\":\"TEACHER\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("TEACHER"));

        verify(service).assignRole(id, Role.TEACHER, "admin");
    }

    @Test
    void invalidRoleReturns400() throws Exception {
        UUID id = UUID.randomUUID();
        mvc.perform(post("/api/v1/admin/users/" + id + "/role").with(TestTokens.admin())
                        .contentType(MediaType.APPLICATION_JSON).content("{\"role\":\"SUPERHERO\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION"));
        verifyNoInteractions(service);
    }

    @Test
    void adminGetsStats() throws Exception {
        when(service.statistics()).thenReturn(Map.of("totalUsers", 3L, "students", 1L));

        mvc.perform(get("/api/v1/admin/stats").with(TestTokens.admin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalUsers").value(3))
                .andExpect(jsonPath("$.students").value(1));
    }

    @Test
    void adminGetsLogs() throws Exception {
        when(service.recentLogs(100)).thenReturn(List.of());

        mvc.perform(get("/api/v1/admin/logs").with(TestTokens.admin()))
                .andExpect(status().isOk());
    }

    @Test
    void adminDeletesCourse() throws Exception {
        UUID id = UUID.randomUUID();

        mvc.perform(delete("/api/v1/admin/courses/" + id).with(TestTokens.admin()))
                .andExpect(status().isNoContent());

        verify(service).deleteCourse(id);
    }
}
