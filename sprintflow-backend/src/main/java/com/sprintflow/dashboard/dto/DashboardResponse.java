package com.sprintflow.dashboard.dto;

import java.util.Map;

public record DashboardResponse(
    long totalProjects,
    long totalTasks,
    long todoTasks,
    long inProgressTasks,
    long inReviewTasks,
    long completedTasks,
    long blockedTasks,
    long lowPriorityTasks,
    long mediumPriorityTasks,
    long highPriorityTasks,
    long urgentTasks,
    long totalSprints,
    long activeSprints,
    long completedSprints,
    Map<String, Long> taskStatusSummary,
    Map<String, Long> taskPrioritySummary
) {}
