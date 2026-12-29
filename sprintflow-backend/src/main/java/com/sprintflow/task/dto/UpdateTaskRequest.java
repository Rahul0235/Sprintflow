package com.sprintflow.task.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record UpdateTaskRequest(

    @NotBlank
    @Size(max = 200)
    String title,

    String description,

    @NotBlank
    String status,

    @NotBlank
    String priority,

    String assigneeId,

    LocalDate dueDate

) {}
