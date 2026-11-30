package com.example.homework.handler;

import com.example.homework.domain.AlreadyEnrolled;
import com.example.homework.domain.AssignmentNotFound;
import com.example.homework.domain.CannotModifySelf;
import com.example.homework.domain.CourseNotFound;
import com.example.homework.domain.DeadlineExceeded;
import com.example.homework.domain.DuplicateAssignment;
import com.example.homework.domain.DuplicateUser;
import com.example.homework.domain.ForbiddenTransition;
import com.example.homework.domain.InvalidInviteCode;
import com.example.homework.domain.InvalidCourseTeacher;
import com.example.homework.domain.InvalidVerificationCode;
import com.example.homework.domain.NotEnrolled;
import com.example.homework.domain.SubmissionFileNotFound;
import com.example.homework.domain.SubmissionNotFound;
import com.example.homework.domain.TeacherAssignedToCourses;
import com.example.homework.domain.UserNotFound;
import com.example.homework.domain.VerificationAttemptsExceeded;
import com.example.homework.domain.VerificationCooldown;
import com.example.homework.domain.VerificationExpired;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.util.Comparator;
import java.util.UUID;

@RestControllerAdvice
public class ApiExceptionHandler {
    static final String CORRELATION_HEADER = "X-Correlation-Id";
    private static final Logger log = LoggerFactory.getLogger(ApiExceptionHandler.class);

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiError> onValidation(MethodArgumentNotValidException ex, HttpServletRequest request) {
        String message = ex.getBindingResult().getFieldErrors().stream()
                .sorted(Comparator.comparing(FieldError::getField))
                .findFirst()
                .map(e -> humanize(e.getField()) + " " + e.getDefaultMessage())
                .orElse("request is not valid");
        return build(HttpStatus.BAD_REQUEST, "VALIDATION", message, correlationId(request));
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ApiError> onBadPathValue(MethodArgumentTypeMismatchException ex, HttpServletRequest request) {
        String message = UUID.class.equals(ex.getRequiredType())
                ? ex.getName() + " must be a UUID"
                : ex.getName() + " is invalid";
        return build(HttpStatus.BAD_REQUEST, "VALIDATION", message, correlationId(request));
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ApiError> onUnreadableBody(HttpServletRequest request) {
        return build(HttpStatus.BAD_REQUEST, "VALIDATION", "body must be JSON", correlationId(request));
    }

        @ExceptionHandler(AssignmentNotFound.class)
    public ResponseEntity<ApiError> onNotFound(AssignmentNotFound ex, HttpServletRequest request) {
        return build(HttpStatus.NOT_FOUND, "NOT_FOUND", ex.getMessage(), correlationId(request));
    }

    @ExceptionHandler(CourseNotFound.class)
    public ResponseEntity<ApiError> onCourseNotFound(CourseNotFound ex, HttpServletRequest request) {
        return build(HttpStatus.NOT_FOUND, "NOT_FOUND", ex.getMessage(), correlationId(request));
    }

        @ExceptionHandler(SubmissionNotFound.class)
    public ResponseEntity<ApiError> onSubmissionNotFound(SubmissionNotFound ex, HttpServletRequest request) {
        return build(HttpStatus.NOT_FOUND, "NOT_FOUND", ex.getMessage(), correlationId(request));
    }

    @ExceptionHandler(SubmissionFileNotFound.class)
    public ResponseEntity<ApiError> onSubmissionFileNotFound(
            SubmissionFileNotFound ex, HttpServletRequest request) {
        return build(HttpStatus.NOT_FOUND, "NOT_FOUND", ex.getMessage(), correlationId(request));
    }

    @ExceptionHandler(UserNotFound.class)
    public ResponseEntity<ApiError> onUserNotFound(UserNotFound ex, HttpServletRequest request) {
        return build(HttpStatus.NOT_FOUND, "NOT_FOUND", ex.getMessage(), correlationId(request));
    }

    @ExceptionHandler(CannotModifySelf.class)
    public ResponseEntity<ApiError> onCannotModifySelf(CannotModifySelf ex, HttpServletRequest request) {
        return build(HttpStatus.CONFLICT, "CANNOT_MODIFY_SELF", ex.getMessage(), correlationId(request));
    }

    @ExceptionHandler(InvalidCourseTeacher.class)
    public ResponseEntity<ApiError> onInvalidCourseTeacher(InvalidCourseTeacher ex, HttpServletRequest request) {
        return build(HttpStatus.BAD_REQUEST, "INVALID_COURSE_TEACHER", ex.getMessage(), correlationId(request));
    }

    @ExceptionHandler(TeacherAssignedToCourses.class)
    public ResponseEntity<ApiError> onTeacherAssignedToCourses(TeacherAssignedToCourses ex,
                                                               HttpServletRequest request) {
        return build(HttpStatus.CONFLICT, "TEACHER_ASSIGNED_TO_COURSES", ex.getMessage(), correlationId(request));
    }

    @ExceptionHandler(InvalidInviteCode.class)
    public ResponseEntity<ApiError> onInvalidInviteCode(InvalidInviteCode ex, HttpServletRequest request) {
        return build(HttpStatus.NOT_FOUND, "INVALID_INVITE_CODE", ex.getMessage(), correlationId(request));
    }

    @ExceptionHandler(AlreadyEnrolled.class)
    public ResponseEntity<ApiError> onAlreadyEnrolled(AlreadyEnrolled ex, HttpServletRequest request) {
        return build(HttpStatus.CONFLICT, "ALREADY_ENROLLED", ex.getMessage(), correlationId(request));
    }

    @ExceptionHandler(NotEnrolled.class)
    public ResponseEntity<ApiError> onNotEnrolled(NotEnrolled ex, HttpServletRequest request) {
        return build(HttpStatus.FORBIDDEN, "NOT_ENROLLED", ex.getMessage(), correlationId(request));
    }

    @ExceptionHandler(DeadlineExceeded.class)
    public ResponseEntity<ApiError> onDeadlineExceeded(DeadlineExceeded ex, HttpServletRequest request) {
        return build(HttpStatus.CONFLICT, "DEADLINE_EXCEEDED", ex.getMessage(), correlationId(request));
    }

    @ExceptionHandler(DuplicateUser.class)
    public ResponseEntity<ApiError> onDuplicateUser(DuplicateUser ex, HttpServletRequest request) {
        return build(HttpStatus.CONFLICT, "DUPLICATE_USER", ex.getMessage(), correlationId(request));
    }

    @ExceptionHandler(InvalidVerificationCode.class)
    public ResponseEntity<ApiError> onInvalidVerificationCode(InvalidVerificationCode ex, HttpServletRequest request) {
        return build(HttpStatus.BAD_REQUEST, "INVALID_VERIFICATION_CODE", ex.getMessage(), correlationId(request));
    }

    @ExceptionHandler(VerificationExpired.class)
    public ResponseEntity<ApiError> onVerificationExpired(VerificationExpired ex, HttpServletRequest request) {
        return build(HttpStatus.GONE, "VERIFICATION_EXPIRED", ex.getMessage(), correlationId(request));
    }

    @ExceptionHandler(VerificationAttemptsExceeded.class)
    public ResponseEntity<ApiError> onVerificationAttemptsExceeded(
            VerificationAttemptsExceeded ex, HttpServletRequest request) {
        return build(HttpStatus.CONFLICT, "VERIFICATION_ATTEMPTS_EXCEEDED",
                ex.getMessage(), correlationId(request));
    }

    @ExceptionHandler(VerificationCooldown.class)
    public ResponseEntity<ApiError> onVerificationCooldown(
            VerificationCooldown ex, HttpServletRequest request) {
        return build(HttpStatus.TOO_MANY_REQUESTS, "VERIFICATION_COOLDOWN",
                ex.getMessage(), correlationId(request));
    }

    @ExceptionHandler(DuplicateAssignment.class)
    public ResponseEntity<ApiError> onDuplicate(DuplicateAssignment ex, HttpServletRequest request) {
        return build(HttpStatus.CONFLICT, "DUPLICATE", ex.getMessage(), correlationId(request));
    }

    @ExceptionHandler(HttpMediaTypeNotSupportedException.class)
    public ResponseEntity<ApiError> onUnsupportedMedia(HttpServletRequest request) {
        return build(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "UNSUPPORTED",
                "content type is not supported", correlationId(request));
    }

    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<ApiError> onUnknownPath(HttpServletRequest request) {
        return build(HttpStatus.NOT_FOUND, "NOT_FOUND", "resource not found", correlationId(request));
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<ApiError> onWrongMethod(HttpServletRequest request) {
        return build(HttpStatus.METHOD_NOT_ALLOWED, "METHOD_NOT_ALLOWED",
                "method is not allowed", correlationId(request));
    }

    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<ApiError> onBadLogin(HttpServletRequest request) {
        return build(HttpStatus.UNAUTHORIZED, "UNAUTHENTICATED", "bad username or password",
                correlationId(request));
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiError> onAccessDenied(HttpServletRequest request) {
        return build(HttpStatus.FORBIDDEN, "FORBIDDEN", "not allowed for your role",
                correlationId(request));
    }

        @ExceptionHandler(ForbiddenTransition.class)
    public ResponseEntity<ApiError> onForbiddenTransition(ForbiddenTransition ex, HttpServletRequest request) {
        return build(HttpStatus.CONFLICT, "FORBIDDEN_TRANSITION", ex.getMessage(), correlationId(request));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiError> onIllegalArgument(IllegalArgumentException ex, HttpServletRequest request) {
        return build(HttpStatus.BAD_REQUEST, "VALIDATION", ex.getMessage(), correlationId(request));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiError> onUnexpected(Exception ex, HttpServletRequest request) {
        String correlationId = correlationId(request);
        log.error("Unexpected error, correlationId={}", correlationId, ex);
        return build(HttpStatus.INTERNAL_SERVER_ERROR, "INTERNAL", "unexpected error", correlationId);
    }

    private static ResponseEntity<ApiError> build(HttpStatus status, String code, String message, String correlationId) {
        return ResponseEntity.status(status).body(new ApiError(code, message, correlationId));
    }

    private static String correlationId(HttpServletRequest request) {
        String header = request.getHeader(CORRELATION_HEADER);
        return (header == null || header.isBlank()) ? UUID.randomUUID().toString() : header;
    }

    private static String humanize(String field) {
        return field.replaceAll("([a-z])([A-Z])", "$1 $2").toLowerCase();
    }
}
