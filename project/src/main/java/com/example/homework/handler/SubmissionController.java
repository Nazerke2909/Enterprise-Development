package com.example.homework.handler;

import com.example.homework.config.SubmissionService;
import com.example.homework.config.SubmissionFile;
import com.example.homework.persistence.SubmissionFeedbackEntity;
import com.example.homework.persistence.SubmissionRecord;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import jakarta.validation.Valid;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/assignments/{assignmentId}/submissions")
public class SubmissionController {

    private final SubmissionService service;

    public SubmissionController(SubmissionService service) {
        this.service = service;
    }

    @Operation(summary = "Submit a textual answer for an assignment")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Submitted",
                    content = @Content(schema = @Schema(implementation = SubmissionResponse.class))),
            @ApiResponse(responseCode = "409", description = "DEADLINE_EXCEEDED",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "403", description = "NOT_ENROLLED",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<SubmissionResponse> submitText(@PathVariable UUID assignmentId,
                                                         @Valid @RequestBody SubmitTextRequest request,
                                                         Authentication authentication) {
        SubmissionRecord record = service.submitText(
                assignmentId, request.textAnswer(), authentication.getName());
        return ResponseEntity.status(201).body(SubmissionResponse.from(record));
    }

    @Operation(summary = "Upload a homework file for an assignment")
    @PostMapping(path = "/file", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<SubmissionResponse> uploadFile(@PathVariable UUID assignmentId,
                                                         @RequestParam("file") MultipartFile file,
                                                         Authentication authentication) {
        SubmissionRecord record = service.uploadFile(assignmentId, file, authentication.getName());
        return ResponseEntity.status(201).body(SubmissionResponse.from(record));
    }

    @Operation(summary = "Download a submission file")
    @GetMapping("/{submissionId}/file")
    public ResponseEntity<Resource> downloadFile(@PathVariable UUID assignmentId,
                                                  @PathVariable UUID submissionId,
                                                  Authentication authentication) {
        SubmissionFile file = service.file(assignmentId, submissionId, authentication.getName());
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment()
                        .filename(file.fileName(), StandardCharsets.UTF_8).build().toString())
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(new FileSystemResource(file.path()));
    }

    @Operation(summary = "Edit a submission's text answer (before the deadline)")
    @PutMapping(path = "/{submissionId}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public SubmissionResponse edit(@PathVariable UUID assignmentId,
                                   @PathVariable UUID submissionId,
                                   @Valid @RequestBody SubmitTextRequest request,
                                   Authentication authentication) {
        return SubmissionResponse.from(
                service.editText(submissionId, request.textAnswer(), authentication.getName()));
    }

    @Operation(summary = "The caller's submission history for an assignment")
    @GetMapping
    public List<SubmissionResponse> history(@PathVariable UUID assignmentId, Authentication authentication) {
        return service.history(assignmentId, authentication.getName()).stream()
                .map(SubmissionResponse::from)
                .toList();
    }

    @Operation(summary = "All submissions for an assignment (TEACHER / ADMIN only)")
    @GetMapping("/all")
    public List<SubmissionResponse> all(@PathVariable UUID assignmentId, Authentication authentication) {
        return service.allForAssignment(assignmentId, authentication.getName()).stream()
                .map(SubmissionResponse::from)
                .toList();
    }

    @Operation(summary = "Grade / comment a submission (TEACHER / ADMIN only)")
    @PostMapping(path = "/{submissionId}/feedback", consumes = MediaType.APPLICATION_JSON_VALUE)
    public SubmissionResponse grade(@PathVariable UUID assignmentId,
                                    @PathVariable UUID submissionId,
                                    @Valid @RequestBody GradeRequest request,
                                    Authentication authentication) {
        return SubmissionResponse.from(service.grade(submissionId, request.grade(), request.comment()));
    }

    @Operation(summary = "Read the grade and teacher comment of a submission")
    @GetMapping("/{submissionId}/feedback")
    public ResponseEntity<FeedbackResponse> feedback(@PathVariable UUID assignmentId,
                                                     @PathVariable UUID submissionId) {
        SubmissionFeedbackEntity fb = service.feedbackFor(submissionId);
        if (fb == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(new FeedbackResponse(fb.getGrade(), fb.getComment(), fb.isReturned(), fb.getUpdatedAt()));
    }

    @Operation(summary = "Return a submission for revision with a comment (TEACHER / ADMIN only)")
    @PostMapping(path = "/{submissionId}/return", consumes = MediaType.APPLICATION_JSON_VALUE)
    public SubmissionResponse returnForRevision(@PathVariable UUID assignmentId,
                                                @PathVariable UUID submissionId,
                                                @RequestBody(required = false) ReturnRequest request,
                                                Authentication authentication) {
        String comment = request == null ? null : request.comment();
        return SubmissionResponse.from(service.returnForRevision(submissionId, comment));
    }
}
