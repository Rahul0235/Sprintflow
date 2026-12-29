package com.sprintflow.organization.controller;

import com.sprintflow.organization.context.OrganizationContext;
import com.sprintflow.organization.context.OrganizationContextRequired;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/test/organization")
public class OrganizationContextTestController {

@GetMapping("/context")
public ResponseEntity<?> getOrganizationContext() {

    try {
        OrganizationContext context =
                OrganizationContextRequired.get();

        return ResponseEntity.ok(Map.of(
                "userId", context.userId(),
                "organizationId", context.organizationId(),
                "role", context.role().name()
        ));

    } catch (IllegalStateException exception) {
        return ResponseEntity.badRequest().body(
                Map.of("message", exception.getMessage())
        );
    }
}
}