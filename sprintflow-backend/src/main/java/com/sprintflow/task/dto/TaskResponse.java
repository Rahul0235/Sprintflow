package com.sprintflow.task.dto;

import com.sprintflow.task.entity.Task;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record TaskResponse(
    String id,
    String organizationId,
    String projectId,
    String sprintId,
    String title,
    String description,
    String status,
    String priority,
    String assigneeId,
    String assigneeName,
    String createdBy,
    LocalDate dueDate,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {
    public static TaskResponse from(Task task) {
        return new TaskResponse(
            task.getId(),
            task.getOrganization().getId(),
            task.getProject().getId(),
            task.getSprint() == null ? null : task.getSprint().getId(),
            task.getTitle(),
            task.getDescription(),
            task.getStatus(),
            task.getPriority(),
            task.getAssignee() == null ? null : task.getAssignee().getId(),
            task.getAssignee() == null ? null : task.getAssignee().getName(),
            task.getCreatedBy().getId(),
            task.getDueDate(),
            task.getCreatedAt(),
            task.getUpdatedAt()
        );
    }
}