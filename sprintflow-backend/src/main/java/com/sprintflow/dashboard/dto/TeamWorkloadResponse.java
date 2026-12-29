package com.sprintflow.dashboard.dto;

public record TeamWorkloadResponse(
    String userId,
    String userName,
    String email,
    long totalTasks,
    long completedTasks,
    long pendingTasks,
    long overdueTasks
) {}
