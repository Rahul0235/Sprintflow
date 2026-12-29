package com.sprintflow.project.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;

import java.time.LocalDate;

public record CreateProjectRequest(

    @NotNull(message = "Workspace ID is required")
    String workspaceId,

    @NotBlank(message = "Project name is required")
    @Size(max = 150)
    String name,

    @NotBlank(message = "Project key is required")
    @Size(max = 30)
    @Pattern(regexp = "^[A-Za-z][A-Za-z0-9_-]*$")
    String projectKey,

    @Size(max = 1000)
    String description,

    LocalDate startDate,

    LocalDate dueDate

) {}
