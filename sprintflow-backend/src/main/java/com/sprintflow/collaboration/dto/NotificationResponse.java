package com.sprintflow.collaboration.dto;

import com.sprintflow.collaboration.entity.Notification;

import java.time.LocalDateTime;

public record NotificationResponse(
    String id,
    String type,
    String title,
    String message,
    String actorId,
    String actorName,
    String entityType,
    String entityId,
    boolean isRead,
    LocalDateTime createdAt
) {
    public static NotificationResponse from(Notification notification) {
        return new NotificationResponse(
            notification.getId(),
            notification.getType(),
            notification.getTitle(),
            notification.getMessage(),
            notification.getActor() == null
                ? null : notification.getActor().getId(),
            notification.getActor() == null
                ? null : notification.getActor().getName(),
            notification.getEntityType(),
            notification.getEntityId(),
            notification.isRead(),
            notification.getCreatedAt()
        );
    }
}
