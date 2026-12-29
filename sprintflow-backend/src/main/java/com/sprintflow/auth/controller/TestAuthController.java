package com.sprintflow.auth.controller;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/test")
public class TestAuthController {

    @GetMapping("/protected")
    public Map<String, Object> protectedEndpoint(
            Authentication authentication) {

        return Map.of(
                "message", "JWT authentication successful",
                "authenticated", authentication.isAuthenticated(),
                "username", authentication.getName()
        );
    }
}