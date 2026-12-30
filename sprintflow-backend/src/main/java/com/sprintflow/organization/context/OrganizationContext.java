package com.sprintflow.organization.context;

import com.sprintflow.common.enums.OrganizationRole;

public record OrganizationContext(
        String userId,
        String organizationId,
        OrganizationRole role,
        boolean superAdmin
) {}
