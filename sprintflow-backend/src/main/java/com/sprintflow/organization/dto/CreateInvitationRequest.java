package com.sprintflow.organization.dto;

import com.sprintflow.common.enums.OrganizationRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record CreateInvitationRequest(

    @NotBlank(message = "Email is required")
    @Email(message = "Enter a valid email")
    String email,

    @NotNull(message = "Organization role is required")
    OrganizationRole role

) {}
