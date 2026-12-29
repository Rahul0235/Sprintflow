package com.sprintflow.sprint.controller;

import com.sprintflow.sprint.dto.AssignSprintTaskRequest;
import com.sprintflow.sprint.dto.CreateSprintRequest;
import com.sprintflow.sprint.dto.SprintResponse;
import com.sprintflow.sprint.service.SprintService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class SprintController {

    private final SprintService sprintService;

    @PostMapping("/sprints")
    @ResponseStatus(HttpStatus.CREATED)
    public SprintResponse create(
            @Valid @RequestBody CreateSprintRequest request) {
        return sprintService.create(request);
    }

    @GetMapping("/projects/{projectId}/sprints")
    public List<SprintResponse> getAll(
            @PathVariable String projectId) {
        return sprintService.getAll(projectId);
    }

    @PatchMapping("/sprints/{sprintId}/start")
    public SprintResponse start(@PathVariable String sprintId) {
        return sprintService.start(sprintId);
    }

    @PatchMapping("/sprints/{sprintId}/complete")
    public SprintResponse complete(@PathVariable String sprintId) {
        return sprintService.complete(sprintId);
    }

    @PostMapping("/sprints/{sprintId}/tasks")
    public Object assignTask(
            @PathVariable String sprintId,
            @Valid @RequestBody AssignSprintTaskRequest request) {
        return sprintService.assignTask(sprintId, request.taskId());
    }

    @DeleteMapping("/sprints/{sprintId}/tasks/{taskId}")
    public Object removeTask(
            @PathVariable String sprintId,
            @PathVariable String taskId) {
        return sprintService.removeTask(sprintId, taskId);
    }
}
