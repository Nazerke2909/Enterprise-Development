package com.example.homework.handler;

import com.example.homework.config.RegistrationService;
import com.example.homework.config.EmailVerificationService;
import com.example.homework.config.TokenService;
import com.example.homework.persistence.AppUserEntity;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.Locale;


@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

        private final AuthenticationManager authentication;
    private final TokenService tokens;
    private final RegistrationService registration;
    private final EmailVerificationService emailVerification;

    public AuthController(AuthenticationManager authentication, TokenService tokens,
                          RegistrationService registration,
                          EmailVerificationService emailVerification) {
        this.authentication = authentication;
        this.tokens = tokens;
        this.registration = registration;
        this.emailVerification = emailVerification;
    }

    @Operation(summary = "Register a new student account")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Account created",
                    content = @Content(schema = @Schema(implementation = MeResponse.class))),
            @ApiResponse(responseCode = "400", description = "VALIDATION",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "409", description = "DUPLICATE_USER",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    @PostMapping(path = "/register", consumes = MediaType.APPLICATION_JSON_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public VerificationRequiredResponse register(@Valid @RequestBody RegisterRequest request) {
        AppUserEntity user = registration.registerStudent(request.username(), request.password());
        emailVerification.sendForNewStudent(user);
        return new VerificationRequiredResponse(
                user.getUsername(), "verification code sent; confirm email before login");
    }

    @PostMapping(path = "/verify-email", consumes = MediaType.APPLICATION_JSON_VALUE)
    public VerificationRequiredResponse verifyEmail(@Valid @RequestBody VerifyEmailRequest request) {
        emailVerification.verify(request.email(), request.code());
        return new VerificationRequiredResponse(request.email(), "email verified");
    }

    @PostMapping(path = "/resend-verification", consumes = MediaType.APPLICATION_JSON_VALUE)
    @ResponseStatus(HttpStatus.ACCEPTED)
    public VerificationRequiredResponse resendVerification(
            @Valid @RequestBody ResendVerificationRequest request) {
        emailVerification.resend(request.email());
        return new VerificationRequiredResponse(request.email(), "verification code resent");
    }

    @Operation(summary = "Log in and get a 15-minute bearer token")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Token issued",
                    content = @Content(schema = @Schema(implementation = LoginResponse.class))),
            @ApiResponse(responseCode = "400", description = "VALIDATION",
                    content = @Content(schema = @Schema(implementation = ApiError.class))),
            @ApiResponse(responseCode = "401", description = "UNAUTHENTICATED: bad username or password",
                    content = @Content(schema = @Schema(implementation = ApiError.class)))
    })
    @PostMapping(path = "/login", consumes = MediaType.APPLICATION_JSON_VALUE)
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        String username = request.username().trim();
        if (username.contains("@")) {
            username = username.toLowerCase(Locale.ROOT);
        }
        Authentication result = authentication.authenticate(
                UsernamePasswordAuthenticationToken.unauthenticated(username, request.password()));
        return new LoginResponse(tokens.issue(result), "Bearer", tokens.expiresInSeconds());
    }
}
