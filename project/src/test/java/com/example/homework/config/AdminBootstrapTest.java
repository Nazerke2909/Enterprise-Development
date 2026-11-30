package com.example.homework.config;

import com.example.homework.domain.Role;
import com.example.homework.persistence.AppUserEntity;
import com.example.homework.persistence.UserRepository;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class AdminBootstrapTest {

    private static final String PASSWORD = "very-strong-pass-123";

    private final UserRepository users = mock(UserRepository.class);
    private final PasswordEncoder encoder = new BCryptPasswordEncoder();

    @Test
    void createsAdminWhenMissing() {
        when(users.existsByUsername("boss")).thenReturn(false);

        new AdminBootstrap(users, encoder, "boss", PASSWORD).run();

        ArgumentCaptor<AppUserEntity> saved = ArgumentCaptor.forClass(AppUserEntity.class);
        verify(users).save(saved.capture());
        assertEquals("boss", saved.getValue().getUsername());
        assertEquals(Role.ADMIN, saved.getValue().getRole());
        assertTrue(encoder.matches(PASSWORD, saved.getValue().getPasswordHash()));
    }

    @Test
    void doesNothingWhenAdminExists() {
        when(users.existsByUsername("boss")).thenReturn(true);
        new AdminBootstrap(users, encoder, "boss", PASSWORD).run();
        verify(users, never()).save(any());
    }

    @Test
    void doesNothingWhenVariablesAreEmpty() {
        new AdminBootstrap(users, encoder, "", "").run();
        verify(users, never()).save(any());
    }

    @Test
    void rejectsShortPassword() {
        when(users.existsByUsername("boss")).thenReturn(false);
        assertThrows(IllegalStateException.class,
                () -> new AdminBootstrap(users, encoder, "boss", "short").run());
        verify(users, never()).save(any());
    }
}
