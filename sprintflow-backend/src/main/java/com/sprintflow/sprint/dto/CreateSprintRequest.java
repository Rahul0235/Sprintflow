package com.sprintflow.sprint.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record CreateSprintRequest(
    @NotNull String projectId,
    @NotBlank @Size(max = 150) String name,
    @Size(max = 1000) String goal,
    @NotNull LocalDate startDate,
    @NotNull LocalDate endDate
) {}
