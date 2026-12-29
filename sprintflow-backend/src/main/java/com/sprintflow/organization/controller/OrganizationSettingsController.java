package com.sprintflow.organization.controller;

import com.sprintflow.organization.dto.OrganizationSettingsResponse;
import com.sprintflow.organization.dto.UpdateOrganizationSettingsRequest;
import com.sprintflow.organization.service.OrganizationSettingsService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/organization/settings")
@RequiredArgsConstructor
public class OrganizationSettingsController {

    private final OrganizationSettingsService settingsService;

    @GetMapping
    public ResponseEntity<OrganizationSettingsResponse> getSettings() {
        return ResponseEntity.ok(settingsService.getSettings());
    }

    @PutMapping
    public ResponseEntity<OrganizationSettingsResponse> updateSettings(
            @Valid @RequestBody UpdateOrganizationSettingsRequest request) {

        return ResponseEntity.ok(
            settingsService.updateSettings(request)
        );
    }
}