package com.example.homework.config;

import com.example.homework.domain.DuplicateUser;
import com.example.homework.domain.Role;
import com.example.homework.persistence.AppUserEntity;
import com.example.homework.persistence.UserRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;
import java.util.Locale;

@Service
public class RegistrationService {

    private final UserRepository users;
    private final PasswordEncoder encoder;

    public RegistrationService(UserRepository users, PasswordEncoder encoder) {
        this.users = users;
        this.encoder = encoder;
    }

    /** Self-service registration always creates a STUDENT account. */
    @Transactional
    public AppUserEntity registerStudent(String username, String rawPassword) {
        return register(username.trim().toLowerCase(Locale.ROOT), rawPassword, Role.STUDENT);
    }

    @Transactional
    public AppUserEntity register(String username, String rawPassword, Role role) {
        if (users.existsByUsername(username)) {
            throw new DuplicateUser(username);
        }
        AppUserEntity user = new AppUserEntity(
                UUID.randomUUID(), username, encoder.encode(rawPassword), role,
                role != Role.STUDENT);
        try {
            return users.saveAndFlush(user);
        } catch (DataIntegrityViolationException ex) {
            throw new DuplicateUser(username);
        }
    }
}
