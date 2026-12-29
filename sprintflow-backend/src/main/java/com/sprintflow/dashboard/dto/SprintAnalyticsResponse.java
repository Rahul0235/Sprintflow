package com.sprintflow.dashboard.dto;

import java.time.LocalDate;

public record SprintAnalyticsResponse(
    String sprintId,
    String projectId,
    String sprintName,
    String status,
    LocalDate startDate,
    LocalDate endDate,
    long totalTasks,
    long completedTasks,
    long pendingTasks,
    double completionPercentage
) {}
