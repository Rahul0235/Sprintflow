package com.sprintflow.organization.dto;

import com.sprintflow.organization.entity.Organization;

import java.time.LocalDateTime;

public record OrganizationSettingsResponse(
    String id,
    String name,
    String slug,
    String description,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {
    public static OrganizationSettingsResponse from(Organization organization) {
        return new OrganizationSettingsResponse(
            organization.getId(),
            organization.getName(),
            organization.getSlug(),
            organization.getDescription(),
            organization.getCreatedAt(),
            organization.getUpdatedAt()
        );
    }
}