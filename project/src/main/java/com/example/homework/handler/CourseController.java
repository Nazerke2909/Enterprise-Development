package com.example.homework.handler;

import com.example.homework.config.CourseService;
import com.example.homework.persistence.CourseRecord;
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

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/courses")
public class CourseController {

    private final CourseService service;

    public CourseController(CourseService service) {
        this.service = service;
    }

    @Operation(summary = "List all available courses (with the caller's enrolled flag)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "All courses"),
            @ApiResponse(responseCode = "401", description = "UNAUTHENTICATED",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    @GetMapping
    public List<CourseResponse> list(Authentication authentication) {
        return service.findAll().stream()
                .map(c -> CourseResponse.from(c, service.isEnrolled(c.id(), authentication.getName())))
                .toList();
    }

    @Operation(summary = "List the courses the caller is enrolled in")
    @GetMapping("/mine")
    public List<CourseResponse> mine(Authentication authentication) {
        return service.findEnrolled(authentication.getName()).stream()
                .map(c -> CourseResponse.from(c, true))
                .toList();
    }

    @Operation(summary = "List courses assigned to the caller as teacher")
    @GetMapping("/teaching")
    public List<CourseResponse> teaching(Authentication authentication) {
        return service.findTeaching(authentication.getName()).stream()
                .map(c -> CourseResponse.from(c, false))
                .toList();
    }

    @Operation(summary = "Read a course by UUID")
    @GetMapping("/{id}")
    public CourseResponse get(@PathVariable UUID id, Authentication authentication) {
        CourseRecord record = service.findById(id);
        return CourseResponse.from(record, service.isEnrolled(id, authentication.getName()));
    }

    @Operation(summary = "Create a course (TEACHER / ADMIN only)")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Created",
                    content = @Content(schema = @Schema(implementation = CourseResponse.class))),
            @ApiResponse(responseCode = "400", description = "VALIDATION",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "403", description = "FORBIDDEN",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<CourseResponse> create(@Valid @RequestBody CreateCourseRequest request,
                                                 Authentication authentication) {
        CourseRecord created = service.create(
                request.title(), request.description(), authentication.getName());
        return ResponseEntity.status(201).body(CourseResponse.from(created, false));
    }

    @Operation(summary = "Enroll the caller (student) into a course by invitation code")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Enrolled",
                    content = @Content(schema = @Schema(implementation = CourseResponse.class))),
            @ApiResponse(responseCode = "404", description = "INVALID_INVITE_CODE",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "409", description = "ALREADY_ENROLLED",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    @PostMapping(path = "/enroll", consumes = MediaType.APPLICATION_JSON_VALUE)
    public CourseResponse enroll(@Valid @RequestBody EnrollRequest request, Authentication authentication) {
        CourseRecord course = service.enrollByCode(request.inviteCode(), authentication.getName());
        return CourseResponse.from(course, true);
    }

    @Operation(summary = "Edit a course's title/description (TEACHER / ADMIN only)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Updated",
                    content = @Content(schema = @Schema(implementation = CourseResponse.class))),
            @ApiResponse(responseCode = "400", description = "VALIDATION",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "403", description = "FORBIDDEN",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "404", description = "NOT_FOUND",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    @PutMapping(path = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public CourseResponse update(@PathVariable UUID id,
                                 @Valid @RequestBody UpdateCourseRequest request,
                                 Authentication authentication) {
        CourseRecord updated = service.update(id, request.title(), request.description());
        return CourseResponse.from(updated, service.isEnrolled(id, authentication.getName()));
    }

    @Operation(summary = "Add a student to a course by username (TEACHER / ADMIN only)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Student enrolled"),
            @ApiResponse(responseCode = "404", description = "Course or student NOT_FOUND",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "409", description = "ALREADY_ENROLLED",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    @PostMapping(path = "/{id}/students", consumes = MediaType.APPLICATION_JSON_VALUE)
    public CourseResponse addStudent(@PathVariable UUID id,
                                     @Valid @RequestBody AddStudentRequest request,
                                     Authentication authentication) {
        CourseRecord course = service.addStudentByUsername(id, request.username());
        return CourseResponse.from(course, service.isEnrolled(id, authentication.getName()));
    }

    @Operation(summary = "List students enrolled in a course (TEACHER / ADMIN only)")
    @GetMapping("/{id}/students")
    public List<CourseStudentResponse> students(@PathVariable UUID id) {
        return service.students(id).stream().map(CourseStudentResponse::from).toList();
    }
}
