package com.sprintflow.task.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record CreateTaskRequest(

    @NotNull(message = "Project ID is required")
    String projectId,

    @NotBlank(message = "Task title is required")
    @Size(max = 200)
    String title,

    String description,

    String priority,

    String assigneeId,

    LocalDate dueDate

) {}
