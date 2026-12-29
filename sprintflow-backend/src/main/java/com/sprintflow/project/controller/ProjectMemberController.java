package com.sprintflow.project.controller;

import com.sprintflow.project.dto.AddProjectMemberRequest;
import com.sprintflow.project.dto.ProjectMemberResponse;
import com.sprintflow.project.service.ProjectMemberService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/projects/{projectId}/members")
@RequiredArgsConstructor
public class ProjectMemberController {

    private final ProjectMemberService projectMemberService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectMemberResponse addMember(
            @PathVariable String projectId,
            @Valid @RequestBody AddProjectMemberRequest request) {

        return projectMemberService.addMember(projectId, request);
    }

    @GetMapping
    public List<ProjectMemberResponse> getMembers(
            @PathVariable String projectId) {

        return projectMemberService.getMembers(projectId);
    }

    @DeleteMapping("/{userId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeMember(
            @PathVariable String projectId,
            @PathVariable String userId) {

        projectMemberService.removeMember(projectId, userId);
    }
}
