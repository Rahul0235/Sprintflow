package com.sprintflow.task.controller;

import com.sprintflow.task.dto.KanbanBoardResponse;
import com.sprintflow.task.dto.KanbanMoveRequest;
import com.sprintflow.task.dto.TaskResponse;
import com.sprintflow.task.service.KanbanService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class KanbanController {

    private final KanbanService kanbanService;

    @GetMapping("/projects/{projectId}/board")
    public KanbanBoardResponse getBoard(
            @PathVariable String projectId
    ) {
        return kanbanService.getBoard(projectId);
    }

    @PatchMapping("/tasks/{taskId}/move")
    public TaskResponse moveTask(
            @PathVariable String taskId,
            @Valid @RequestBody KanbanMoveRequest request
    ) {
        return kanbanService.moveTask(taskId, request);
    }
}
