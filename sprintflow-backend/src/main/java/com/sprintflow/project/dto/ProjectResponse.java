package com.sprintflow.project.dto;

import com.sprintflow.project.entity.Project;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record ProjectResponse(
    String id,
    String organizationId,
    String workspaceId,
    String name,
    String projectKey,
    String description,
    String status,
    LocalDate startDate,
    LocalDate dueDate,
    String createdBy,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {
    public static ProjectResponse from(Project project) {
        return new ProjectResponse(
            project.getId(),
            project.getOrganization().getId(),
            project.getWorkspace().getId(),
            project.getName(),
            project.getProjectKey(),
            project.getDescription(),
            project.getStatus(),
            project.getStartDate(),
            project.getDueDate(),
            project.getCreatedBy().getId(),
            project.getCreatedAt(),
            project.getUpdatedAt()
        );
    }
}
