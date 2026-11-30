package com.example.homework.handler;

import com.example.homework.config.AssignmentService;
import com.example.homework.domain.AssignmentId;
import com.example.homework.persistence.AssignmentRecord;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/assignments")
public class AssignmentController {

    private final AssignmentService service;

    public AssignmentController(AssignmentService service) {
        this.service = service;
    }

    @Operation(summary = "Create an assignment")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Created",
                    content = @Content(schema = @Schema(implementation = AssignmentResponse.class))),
            @ApiResponse(responseCode = "400", description = "VALIDATION",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "403", description = "Teacher is not assigned to the selected course",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "401", description = "UNAUTHENTICATED",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "409", description = "DUPLICATE business key",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<AssignmentResponse> create(@Valid @RequestBody CreateAssignmentRequest request,
                                                        Authentication authentication) {
                AssignmentRecord created = service.register(
                        AssignmentId.newId(), request.businessKey(), request.title(),
                        authentication.getName(), request.courseId(), request.deadline(),
                        request.maxPoints(), request.description());
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}").buildAndExpand(created.id()).toUri();
        return ResponseEntity.created(location).body(AssignmentResponse.from(created));
    }

    @Operation(summary = "List assignments")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "All assignments"),
            @ApiResponse(responseCode = "401", description = "UNAUTHENTICATED",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    @GetMapping
    public List<AssignmentResponse> list() {
        return service.findAll().stream().map(AssignmentResponse::from).toList();
    }

    @Operation(summary = "Read an assignment by UUID")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Found",
                    content = @Content(schema = @Schema(implementation = AssignmentResponse.class))),
            @ApiResponse(responseCode = "400", description = "id is not a UUID",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "401", description = "UNAUTHENTICATED",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "404", description = "NOT_FOUND",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    @GetMapping("/{id}")
    public AssignmentResponse get(@PathVariable UUID id) {
        return AssignmentResponse.from(service.findById(id));
    }

    @Operation(summary = "Approve an assignment (TEACHER only)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Approved, new status in the body",
                    content = @Content(schema = @Schema(implementation = AssignmentResponse.class))),
            @ApiResponse(responseCode = "401", description = "UNAUTHENTICATED",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "403", description = "FORBIDDEN: not allowed for your role",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "404", description = "NOT_FOUND",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "409", description = "FORBIDDEN_TRANSITION by the status table",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
        @PostMapping("/{id}/approve")
    public AssignmentResponse approve(@PathVariable UUID id, Authentication authentication) {
        return AssignmentResponse.from(service.approve(id, authentication.getName()));
    }

    @Operation(summary = "Edit an assignment: title, description, deadline and maximum points (TEACHER / ADMIN only)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Updated",
                    content = @Content(schema = @Schema(implementation = AssignmentResponse.class))),
            @ApiResponse(responseCode = "400", description = "VALIDATION",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "403", description = "FORBIDDEN",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "404", description = "NOT_FOUND",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    @PutMapping(path = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public AssignmentResponse update(@PathVariable UUID id,
                                     @Valid @RequestBody UpdateAssignmentRequest request,
                                     Authentication authentication) {
        return AssignmentResponse.from(service.update(
                id, request.title(), request.deadline(), request.maxPoints(),
                request.description(), authentication.getName()));
    }
}
