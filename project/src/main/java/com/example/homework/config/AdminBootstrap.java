package com.example.homework.config;

import com.example.homework.domain.Role;
import com.example.homework.persistence.AppUserEntity;
import com.example.homework.persistence.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
@Profile("prod")
public class AdminBootstrap implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrap.class);
    static final int MIN_PASSWORD_LENGTH = 12;

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final String username;
    private final String password;

    public AdminBootstrap(UserRepository users,
                          PasswordEncoder encoder,
                          @Value("${app.bootstrap.admin.username:}") String username,
                          @Value("${app.bootstrap.admin.password:}") String password) {
        this.users = users;
        this.encoder = encoder;
        this.username = username;
        this.password = password;
    }

    @Override
    public void run(String... args) {
        if (username.isBlank() || password.isBlank()) {
            log.warn("ADMIN_USERNAME / ADMIN_PASSWORD are not set: no admin will be created");
            return;
        }
        if (users.existsByUsername(username)) {
            log.info("Admin '{}' already exists, bootstrap skipped", username);
            return;
        }
        if (password.length() < MIN_PASSWORD_LENGTH) {
            throw new IllegalStateException(
                    "ADMIN_PASSWORD must be at least " + MIN_PASSWORD_LENGTH + " characters");
        }

        users.save(new AppUserEntity(UUID.randomUUID(), username, encoder.encode(password), Role.ADMIN));
        log.info("Bootstrap admin '{}' created", username);
    }
}
