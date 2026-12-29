package com.sprintflow.auth.dto;

public record RefreshTokenResponse(
        String message,
        String accessToken,
        String tokenType,
        long expiresIn
) {
}