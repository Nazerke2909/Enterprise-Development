package com.example.homework.handler;

import com.example.homework.config.GradebookService;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/courses/{courseId}/gradebook")
public class GradebookController {

    private final GradebookService service;

    public GradebookController(GradebookService service) {
        this.service = service;
    }

    @Operation(summary = "View the gradebook of a course (TEACHER / ADMIN only)")
    @GetMapping
    public GradebookResponse gradebook(@PathVariable UUID courseId) {
        return service.gradebook(courseId);
    }

    @Operation(summary = "Export the course gradebook as CSV (TEACHER / ADMIN only)")
    @GetMapping(value = "/export", produces = "text/csv")
    public ResponseEntity<String> export(@PathVariable UUID courseId) {
        String csv = service.gradebookCsv(courseId);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"gradebook-" + courseId + ".csv\"")
                .contentType(new MediaType("text", "csv"))
                .body(csv);
    }
}
