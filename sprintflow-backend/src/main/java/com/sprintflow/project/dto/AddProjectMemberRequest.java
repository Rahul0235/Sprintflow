package com.sprintflow.project.dto;

import com.sprintflow.common.enums.ProjectMemberRole;
import jakarta.validation.constraints.NotNull;

public record AddProjectMemberRequest(

    @NotNull(message = "User ID is required")
    String userId,

    @NotNull(message = "Project role is required")
    ProjectMemberRole role

) {}
