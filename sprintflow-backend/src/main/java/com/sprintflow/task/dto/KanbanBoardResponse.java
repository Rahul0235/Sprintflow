package com.sprintflow.task.dto;

import java.util.List;
import java.util.Map;

public record KanbanBoardResponse(
    String projectId,
    Map<String, List<TaskResponse>> columns
) {}
