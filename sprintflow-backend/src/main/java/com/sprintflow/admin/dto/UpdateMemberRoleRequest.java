package com.sprintflow.admin.dto;

import com.sprintflow.common.enums.OrganizationRole;
import jakarta.validation.constraints.NotNull;

public record UpdateMemberRoleRequest(
    @NotNull OrganizationRole role
) {}