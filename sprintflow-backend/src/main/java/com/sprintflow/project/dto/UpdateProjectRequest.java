package com.sprintflow.project.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record UpdateProjectRequest(

    @NotBlank
    @Size(max = 150)
    String name,

    @Size(max = 1000)
    String description,

    @NotBlank
    String status,

    LocalDate startDate,

    LocalDate dueDate

) {}
