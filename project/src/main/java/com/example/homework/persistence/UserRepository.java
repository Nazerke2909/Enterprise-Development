package com.example.homework.persistence;

import com.example.homework.domain.Role;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<AppUserEntity, UUID> {

    Optional<AppUserEntity> findByUsername(String username);

    boolean existsByUsername(String username);

    List<AppUserEntity> findAllByOrderByUsernameAsc();

    long countByRole(Role role);

    long countByBlocked(boolean blocked);
}