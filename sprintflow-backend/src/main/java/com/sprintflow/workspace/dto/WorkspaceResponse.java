package com.sprintflow.workspace.dto;

import com.sprintflow.workspace.entity.Workspace;

import java.time.LocalDateTime;

public record WorkspaceResponse(
        String id,
        String organizationId,
        String name,
        String description,
        String createdBy,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public static WorkspaceResponse from(Workspace workspace) {
        return new WorkspaceResponse(
                workspace.getId(),
                workspace.getOrganization().getId(),
                workspace.getName(),
                workspace.getDescription(),
                workspace.getCreatedBy().getId(),
                workspace.getCreatedAt(),
                workspace.getUpdatedAt()
        );
    }
}