package com.sprintflow.security.service;

import com.sprintflow.security.entity.RefreshToken;
import com.sprintflow.security.repository.RefreshTokenRepository;
import com.sprintflow.security.jwt.JwtService;
import com.sprintflow.user.entity.User;
import com.sprintflow.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Base64;

@Service
@RequiredArgsConstructor
public class RefreshTokenService {

    private final RefreshTokenRepository refreshTokenRepository;
    private final UserRepository userRepository;
    private final JwtService jwtService;

    @Value("${app.jwt.refresh-token-expiration}")
    private long refreshTokenExpiration;

    private final SecureRandom secureRandom = new SecureRandom();

    @Transactional
    public String createRefreshToken(String userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        String rawToken = generateRawToken();

        RefreshToken refreshToken = new RefreshToken();
        refreshToken.setUser(user);
        refreshToken.setTokenHash(hashToken(rawToken));
        refreshToken.setExpiresAt(
                LocalDateTime.now().plus(
                        Duration.ofMillis(refreshTokenExpiration)
                )
        );
        refreshToken.setRevoked(false);

        refreshTokenRepository.save(refreshToken);

        return rawToken;
    }

    @Transactional
    public TokenRotation rotateRefreshToken(String rawToken) {

        if (rawToken == null || rawToken.isBlank()) {
            throw new IllegalArgumentException("Refresh token is required");
        }

        String tokenHash = hashToken(rawToken);

        RefreshToken existingToken = refreshTokenRepository
                .findByTokenHash(tokenHash)
                .orElseThrow(() ->
                        new IllegalArgumentException("Invalid refresh token"));

        if (existingToken.isRevoked()) {
            throw new IllegalArgumentException("Refresh token has been revoked");
        }

        if (!existingToken.getExpiresAt().isAfter(LocalDateTime.now())) {
            throw new IllegalArgumentException("Refresh token has expired");
        }

        User user = existingToken.getUser();

        if (user.getAccountStatus() !=
                com.sprintflow.common.enums.AccountStatus.ACTIVE) {
            throw new IllegalArgumentException("User account is not active");
        }

        // Revoke the old refresh token.
        existingToken.setRevoked(true);
        refreshTokenRepository.save(existingToken);

        // Generate a new refresh token.
        String newRefreshToken = createRefreshToken(user.getId());

        // Generate a new access token.
        String newAccessToken = jwtService.generateAccessToken(
                user.getId(),
                user.getEmail()
        );

        return new TokenRotation(newAccessToken, newRefreshToken);
    }

    @Transactional
public void revokeRefreshToken(String rawToken) {

    // Nothing to revoke if the cookie is missing.
    if (rawToken == null || rawToken.isBlank()) {
        return;
    }

    String tokenHash = hashToken(rawToken);

    refreshTokenRepository.findByTokenHash(tokenHash)
            .ifPresent(refreshToken -> {

                if (!refreshToken.isRevoked()) {
                    refreshToken.setRevoked(true);
                    refreshTokenRepository.save(refreshToken);
                }
            });
}

    private String generateRawToken() {

        byte[] randomBytes = new byte[32];
        secureRandom.nextBytes(randomBytes);

        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);
    }

    private String hashToken(String token) {

        try {
            MessageDigest digest =
                    MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                    token.getBytes(StandardCharsets.UTF_8));

            return Base64.getEncoder().encodeToString(hash);

        } catch (Exception exception) {
            throw new IllegalStateException(
                    "Unable to hash refresh token", exception);
        }
    }

    public record TokenRotation(
            String accessToken,
            String refreshToken
    ) {
    }
}
