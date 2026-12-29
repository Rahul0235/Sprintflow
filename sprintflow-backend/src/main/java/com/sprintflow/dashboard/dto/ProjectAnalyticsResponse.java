package com.sprintflow.dashboard.dto;

public record ProjectAnalyticsResponse(
    String projectId,
    String projectName,
    String projectKey,
    long totalTasks,
    long completedTasks,
    long inProgressTasks,
    long overdueTasks,
    double completionPercentage
) {}
