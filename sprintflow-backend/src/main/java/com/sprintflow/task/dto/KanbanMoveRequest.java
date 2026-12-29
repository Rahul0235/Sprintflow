package com.sprintflow.task.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record KanbanMoveRequest(

    @NotBlank
    String status,

    @NotNull
    @Min(0)
    Long position

) {}
