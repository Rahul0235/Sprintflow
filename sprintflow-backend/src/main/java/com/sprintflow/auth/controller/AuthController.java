package com.sprintflow.auth.controller;

import com.sprintflow.auth.dto.RegisterRequest;
import com.sprintflow.auth.dto.RegisterResponse;
import com.sprintflow.auth.dto.LoginRequest;
import com.sprintflow.auth.dto.LoginResponse;
import com.sprintflow.auth.service.AuthService;
import com.sprintflow.security.service.RefreshTokenService;
import org.springframework.security.core.Authentication;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.sprintflow.auth.dto.RefreshTokenResponse;

import com.sprintflow.auth.dto.CurrentUserResponse;
import org.springframework.security.core.Authentication;

import java.time.Duration;
import java.util.List;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final RefreshTokenService refreshTokenService;

    @PostMapping("/register")
    public ResponseEntity<RegisterResponse> register(
            @Valid @RequestBody RegisterRequest request) {

        RegisterResponse response = authService.register(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request) {

        LoginResponse response = authService.login(request);

        // Generate and store the refresh token.
        String refreshToken =
                refreshTokenService.createRefreshToken(response.getUserId());

        // Send refresh token using an HttpOnly cookie.
        ResponseCookie cookie = ResponseCookie
                .from("refreshToken", refreshToken)
                .httpOnly(true)
                .secure(false)
                .sameSite("Strict")
                .path("/api/v1/auth")
                .maxAge(Duration.ofDays(7))
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(response);
    }

    @PostMapping("/refresh")
    public ResponseEntity<RefreshTokenResponse> refresh(
        @CookieValue(name = "refreshToken", required = false)
        String refreshToken) {

    RefreshTokenService.TokenRotation rotation =
            refreshTokenService.rotateRefreshToken(refreshToken);

    ResponseCookie cookie = ResponseCookie
            .from("refreshToken", rotation.refreshToken())
            .httpOnly(true)
            .secure(false)
            .sameSite("Strict")
            .path("/api/v1/auth")
            .maxAge(Duration.ofDays(7))
            .build();

    RefreshTokenResponse response = new RefreshTokenResponse(
            "Token refreshed successfully",
            rotation.accessToken(),
            "Bearer",
            900
    );

    return ResponseEntity.ok()
            .header(HttpHeaders.SET_COOKIE, cookie.toString())
            .body(response);
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
        @CookieValue(name = "refreshToken", required = false)
        String refreshToken) {

    // Revoke the current refresh token.
    refreshTokenService.revokeRefreshToken(refreshToken);

    // Clear the refresh-token cookie.
    ResponseCookie cookie = ResponseCookie
            .from("refreshToken", "")
            .httpOnly(true)
            .secure(false)
            .sameSite("Strict")
            .path("/api/v1/auth")
            .maxAge(Duration.ZERO)
            .build();

    return ResponseEntity.ok()
            .header(HttpHeaders.SET_COOKIE, cookie.toString())
            .build();
    }


@GetMapping("/me")
public ResponseEntity<CurrentUserResponse> getCurrentUser(
        Authentication authentication) {

    CurrentUserResponse response =
            authService.getCurrentUser(authentication.getName());

    return ResponseEntity.ok(response);
}

@GetMapping("/organizations")
public ResponseEntity<List<LoginResponse.OrganizationInfo>>
        getUserOrganizations(Authentication authentication) {

    List<LoginResponse.OrganizationInfo> organizations =
            authService.getUserOrganizations(authentication.getName());

    return ResponseEntity.ok(organizations);
  }

  @PostMapping("/organizations/{organizationId}/select")
public ResponseEntity<LoginResponse.OrganizationInfo>
        selectOrganization(
                @PathVariable String organizationId,
                Authentication authentication) {

    LoginResponse.OrganizationInfo response =
            authService.selectOrganization(
                    authentication.getName(),
                    organizationId
            );

    return ResponseEntity.ok(response);
  }
}
