package com.example.homework.handler;

import com.example.homework.config.CourseMaterialService;
import com.example.homework.persistence.CourseMaterialRecord;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/courses/{courseId}/materials")
public class CourseMaterialController {

    private final CourseMaterialService service;

    public CourseMaterialController(CourseMaterialService service) {
        this.service = service;
    }

    @Operation(summary = "Upload a course material (TEACHER / ADMIN only)")
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<CourseMaterialResponse> upload(@PathVariable UUID courseId,
                                                         @RequestParam("file") MultipartFile file,
                                                         Authentication authentication) {
        CourseMaterialRecord record = service.upload(courseId, file, authentication.getName());
        return ResponseEntity.status(201).body(CourseMaterialResponse.from(record));
    }

        @Operation(summary = "List course materials")
    @GetMapping
    public List<CourseMaterialResponse> list(@PathVariable UUID courseId) {
        return service.list(courseId).stream().map(CourseMaterialResponse::from).toList();
    }

    @Operation(summary = "Download a course material file")
    @GetMapping("/{materialId}/file")
    public ResponseEntity<Resource> download(@PathVariable UUID courseId,
                                             @PathVariable UUID materialId) {
        CourseMaterialService.MaterialFile file = service.download(courseId, materialId);
        MediaType type = MediaType.APPLICATION_OCTET_STREAM;
        if (file.contentType() != null && !file.contentType().isBlank()) {
            type = MediaType.parseMediaType(file.contentType());
        }
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment()
                        .filename(file.fileName(), StandardCharsets.UTF_8).build().toString())
                .contentType(type)
                .body(new FileSystemResource(file.path()));
    }

    @Operation(summary = "Delete a course material (TEACHER / ADMIN only)")
    @DeleteMapping("/{materialId}")
    public ResponseEntity<Void> delete(@PathVariable UUID courseId, @PathVariable UUID materialId) {
        service.delete(materialId);
        return ResponseEntity.noContent().build();
    }
}
