package com.sprintflow.collaboration.dto;

import com.sprintflow.collaboration.entity.ActivityLog;

import java.time.LocalDateTime;

public record ActivityLogResponse(
    String id,
    String actorId,
    String actorName,
    String entityType,
    String entityId,
    String action,
    String details,
    LocalDateTime createdAt
) {
    public static ActivityLogResponse from(ActivityLog log) {
        return new ActivityLogResponse(
            log.getId(),
            log.getActor().getId(),
            log.getActor().getName(),
            log.getEntityType(),
            log.getEntityId(),
            log.getAction(),
            log.getDetails(),
            log.getCreatedAt()
        );
    }
}