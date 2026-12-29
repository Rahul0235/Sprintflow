package com.sprintflow.workspace.controller;

import com.sprintflow.workspace.dto.CreateWorkspaceRequest;
import com.sprintflow.workspace.dto.WorkspaceResponse;
import com.sprintflow.workspace.service.WorkspaceService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/workspaces")
@RequiredArgsConstructor
public class WorkspaceController {

    private final WorkspaceService workspaceService;

    @PostMapping
    public ResponseEntity<WorkspaceResponse> createWorkspace(
            @Valid @RequestBody CreateWorkspaceRequest request) {

        var workspace = workspaceService.createWorkspace(
                request.name(),
                request.description()
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(WorkspaceResponse.from(workspace));
    }

    @GetMapping
    public ResponseEntity<List<WorkspaceResponse>> getWorkspaces() {

        List<WorkspaceResponse> workspaces =
                workspaceService.getWorkspaces()
                        .stream()
                        .map(WorkspaceResponse::from)
                        .toList();

        return ResponseEntity.ok(workspaces);
    }

    @GetMapping("/{workspaceId}")
    public ResponseEntity<WorkspaceResponse> getWorkspaceById(
        @PathVariable String workspaceId) {

    var workspace =
            workspaceService.getWorkspaceById(workspaceId);

    return ResponseEntity.ok(
            WorkspaceResponse.from(workspace)
    );
  }
    @PutMapping("/{workspaceId}")
    public ResponseEntity<WorkspaceResponse> updateWorkspace(
        @PathVariable String workspaceId,
        @Valid @RequestBody CreateWorkspaceRequest request) {

    var workspace = workspaceService.updateWorkspace(
            workspaceId,
            request.name(),
            request.description()
    );

    return ResponseEntity.ok(
            WorkspaceResponse.from(workspace)
    );
  }
    @DeleteMapping("/{workspaceId}")
    public ResponseEntity<Void> deleteWorkspace(
        @PathVariable String workspaceId) {

    workspaceService.deleteWorkspace(workspaceId);

    return ResponseEntity.noContent().build();
   }
}