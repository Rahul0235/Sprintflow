package com.sprintflow.organization.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateOrganizationSettingsRequest(

    @NotBlank(message = "Organization name is required")
    @Size(max = 150, message = "Organization name cannot exceed 150 characters")
    String name,

    @Size(max = 500, message = "Description cannot exceed 500 characters")
    String description

) {}