package com.example.homework.config;

import com.example.homework.domain.Role;
import com.example.homework.persistence.AppUserEntity;
import com.example.homework.persistence.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.UUID;

/** Seeds the three demo accounts directly into app_user on startup (dev only). */
@Component
@Profile("dev")
public class UserSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(UserSeeder.class);

    private final UserRepository users;
    private final PasswordEncoder encoder;

    public UserSeeder(UserRepository users, PasswordEncoder encoder) {
        this.users = users;
        this.encoder = encoder;
    }

    @Override
    public void run(String... args) {
        seed("admin", "admin123", Role.ADMIN);
        seed("teacher", "teacher123", Role.TEACHER);
        seed("student", "student123", Role.STUDENT);
    }

    private void seed(String username, String password, Role role) {
        if (users.existsByUsername(username)) {
            return;
        }
        users.save(new AppUserEntity(UUID.randomUUID(), username, encoder.encode(password), role));
        log.info("Seeded user '{}' with role {}", username, role);
    }
}