package com.sprintflow.sprint.dto;

import jakarta.validation.constraints.NotBlank;

public record AssignSprintTaskRequest(
    @NotBlank String taskId
) {}
