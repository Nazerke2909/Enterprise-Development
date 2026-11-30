package com.example.homework.handler;

import com.example.homework.config.AdminService;
import com.example.homework.domain.Role;
import com.example.homework.persistence.AppUserEntity;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

/**
 * Administration endpoints, all restricted to the ADMIN role.
 *
 * <ul>
 *   <li>User management: create, list, block, unblock</li>
 *   <li>Role assignment</li>
 *   <li>Course management: create, list all, assign teacher, delete</li>
 *   <li>Platform statistics</li>
 *   <li>Recent system logs</li>
 * </ul>
 */
@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService service;

    public AdminController(AdminService service) {
        this.service = service;
    }

    // ---- User management ----

    @Operation(summary = "List all users (ADMIN only)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "All users"),
            @ApiResponse(responseCode = "403", description = "FORBIDDEN",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    @GetMapping("/users")
    public List<AdminUserResponse> listUsers() {
        return service.listUsers().stream().map(AdminUserResponse::from).toList();
    }

    @Operation(summary = "Create a user with a selected role (ADMIN only)")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Created",
                    content = @Content(schema = @Schema(implementation = AdminUserResponse.class))),
            @ApiResponse(responseCode = "400", description = "VALIDATION",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "409", description = "DUPLICATE_USER",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    @PostMapping(path = "/users", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<AdminUserResponse> createUser(
            @Valid @RequestBody CreateAdminUserRequest request) {
        AppUserEntity user = service.createUser(
                request.username(), request.password(), Role.valueOf(request.role()));
        return ResponseEntity.status(201).body(AdminUserResponse.from(user));
    }

    @Operation(summary = "Block a user so they can no longer sign in (ADMIN only)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "User blocked",
                    content = @Content(schema = @Schema(implementation = AdminUserResponse.class))),
            @ApiResponse(responseCode = "404", description = "NOT_FOUND",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "409", description = "CANNOT_MODIFY_SELF",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    @PostMapping("/users/{id}/block")
    public AdminUserResponse blockUser(@PathVariable UUID id, Authentication authentication) {
        AppUserEntity user = service.blockUser(id, authentication.getName());
        return AdminUserResponse.from(user);
    }

    @Operation(summary = "Unblock a user (ADMIN only)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "User unblocked",
                    content = @Content(schema = @Schema(implementation = AdminUserResponse.class))),
            @ApiResponse(responseCode = "404", description = "NOT_FOUND",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    @PostMapping("/users/{id}/unblock")
    public AdminUserResponse unblockUser(@PathVariable UUID id, Authentication authentication) {
        AppUserEntity user = service.unblockUser(id, authentication.getName());
        return AdminUserResponse.from(user);
    }

    // ---- Role assignment ----

    @Operation(summary = "Assign a role to a user (ADMIN only)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Role assigned",
                    content = @Content(schema = @Schema(implementation = AdminUserResponse.class))),
            @ApiResponse(responseCode = "400", description = "VALIDATION",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "404", description = "NOT_FOUND",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "409", description = "CANNOT_MODIFY_SELF",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    @PostMapping(path = "/users/{id}/role", consumes = MediaType.APPLICATION_JSON_VALUE)
    public AdminUserResponse assignRole(@PathVariable UUID id,
                                        @Valid @RequestBody AssignRoleRequest request,
                                        Authentication authentication) {
        AppUserEntity user = service.assignRole(id, Role.valueOf(request.role()), authentication.getName());
        return AdminUserResponse.from(user);
    }

    // ---- Course management ----

    @Operation(summary = "List every course on the platform (ADMIN only)")
    @GetMapping("/courses")
    public List<CourseResponse> listCourses() {
        return service.listAllCourses().stream()
                .map(c -> CourseResponse.from(c, false))
                .toList();
    }

    @Operation(summary = "Assign or unassign a course teacher (ADMIN only)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Teacher assigned"),
            @ApiResponse(responseCode = "400", description = "INVALID_COURSE_TEACHER",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "404", description = "Course or user not found",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    @PutMapping(path = "/courses/{id}/teacher", consumes = MediaType.APPLICATION_JSON_VALUE)
    public CourseResponse assignCourseTeacher(@PathVariable UUID id,
                                              @Valid @RequestBody AssignCourseTeacherRequest request) {
        return CourseResponse.from(service.assignCourseTeacher(id, request.teacherId()), false);
    }

    @Operation(summary = "Delete a course (ADMIN only)")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Deleted"),
            @ApiResponse(responseCode = "404", description = "NOT_FOUND",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    @DeleteMapping("/courses/{id}")
    public ResponseEntity<Void> deleteCourse(@PathVariable UUID id) {
        service.deleteCourse(id);
        return ResponseEntity.noContent().build();
    }

    // ---- Statistics ----

    @Operation(summary = "Platform statistics (ADMIN only)")
    @GetMapping("/stats")
    public PlatformStatsResponse stats() {
        return new PlatformStatsResponse(service.statistics());
    }

    // ---- System logs ----

    @Operation(summary = "Recent system log entries, newest first (ADMIN only)")
    @GetMapping("/logs")
    public List<SystemLogEntry> logs(@RequestParam(name = "limit", defaultValue = "100") int limit) {
        return service.recentLogs(limit);
    }
}
