package com.sprintflow.project.controller;

import com.sprintflow.project.dto.CreateProjectRequest;
import com.sprintflow.project.dto.ProjectResponse;
import com.sprintflow.project.dto.UpdateProjectRequest;
import com.sprintflow.project.service.ProjectService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectResponse createProject(
            @Valid @RequestBody CreateProjectRequest request) {
        return projectService.createProject(request);
    }

    @GetMapping
    public List<ProjectResponse> getProjects(
            @RequestParam(required = false) String workspaceId) {
        return projectService.getProjects(workspaceId);
    }

    @GetMapping("/{projectId}")
    public ProjectResponse getProject(
            @PathVariable String projectId) {
        return projectService.getProject(projectId);
    }

    @PutMapping("/{projectId}")
    public ProjectResponse updateProject(
            @PathVariable String projectId,
            @Valid @RequestBody UpdateProjectRequest request) {
        return projectService.updateProject(projectId, request);
    }

    @DeleteMapping("/{projectId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteProject(@PathVariable String projectId) {
        projectService.deleteProject(projectId);
    }
}
