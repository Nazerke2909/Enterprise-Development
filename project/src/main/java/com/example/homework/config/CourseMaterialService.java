package com.example.homework.config;

import com.example.homework.domain.CourseNotFound;
import com.example.homework.persistence.CourseMaterialEntity;
import com.example.homework.persistence.CourseMaterialRecord;
import com.example.homework.persistence.CourseMaterialRepository;
import com.example.homework.persistence.CourseRepository;
import com.example.homework.persistence.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.UUID;

@Service
public class CourseMaterialService {

    private final CourseMaterialRepository materials;
    private final CourseRepository courses;
    private final UserRepository users;
    private final Path storageDir;

    public CourseMaterialService(CourseMaterialRepository materials,
                                 CourseRepository courses,
                                 UserRepository users,
                                 @Value("${app.storage.dir:uploads}") String storageDir) {
        this.materials = materials;
        this.courses = courses;
        this.users = users;
        this.storageDir = Path.of(storageDir, "materials");
    }

    /** Teacher uploads a course material (any file). */
    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    @Transactional
    public CourseMaterialRecord upload(UUID courseId, MultipartFile file, String actor) {
        courses.findById(courseId).orElseThrow(() -> new CourseNotFound(courseId.toString()));
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("uploaded file is empty");
        }
        String stored = storeFile(courseId, file);
        UUID uploadedBy = users.findByUsername(actor).map(u -> u.getId()).orElse(null);
        CourseMaterialEntity entity = new CourseMaterialEntity(
                UUID.randomUUID(), courseId, file.getOriginalFilename(), stored,
                file.getContentType(), file.getSize(), uploadedBy);
        materials.saveAndFlush(entity);
        return CourseMaterialRecord.from(entity);
    }

    @Transactional(readOnly = true)
    public List<CourseMaterialRecord> list(UUID courseId) {
        courses.findById(courseId).orElseThrow(() -> new CourseNotFound(courseId.toString()));
        return materials.findAllByCourseIdOrderByUploadedAtDesc(courseId).stream()
                .map(CourseMaterialRecord::from)
                .toList();
    }

    @PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
    @Transactional
    public void delete(UUID materialId) {
        materials.deleteById(materialId);
    }

    private String storeFile(UUID courseId, MultipartFile file) {
        try {
            Path dir = storageDir.resolve(courseId.toString());
            Files.createDirectories(dir);
            String safeName = UUID.randomUUID() + "-" + sanitize(file.getOriginalFilename());
            Path target = dir.resolve(safeName);
            file.transferTo(target.toAbsolutePath());
            return target.toString();
        } catch (IOException ex) {
            throw new UncheckedIOException("could not store uploaded file", ex);
        }
    }

    private static String sanitize(String name) {
        if (name == null || name.isBlank()) {
            return "file";
        }
        return Path.of(name).getFileName().toString().replaceAll("[^A-Za-z0-9._-]", "_");
    }
}
