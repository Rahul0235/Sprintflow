package com.sprintflow.sprint.dto;

import com.sprintflow.sprint.entity.Sprint;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record SprintResponse(
    String id,
    String projectId,
    String name,
    String goal,
    String status,
    LocalDate startDate,
    LocalDate endDate,
    LocalDateTime createdAt
) {
    public static SprintResponse from(Sprint sprint) {
        return new SprintResponse(
            sprint.getId(),
            sprint.getProject().getId(),
            sprint.getName(),
            sprint.getGoal(),
            sprint.getStatus(),
            sprint.getStartDate(),
            sprint.getEndDate(),
            sprint.getCreatedAt()
        );
    }
}
