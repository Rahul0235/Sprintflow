package com.sprintflow.task.service;

import com.sprintflow.common.enums.OrganizationRole;
import com.sprintflow.organization.context.OrganizationContextRequired;
import com.sprintflow.project.repository.ProjectRepository;
import com.sprintflow.task.dto.KanbanBoardResponse;
import com.sprintflow.task.dto.KanbanMoveRequest;
import com.sprintflow.task.dto.TaskResponse;
import com.sprintflow.task.entity.Task;
import com.sprintflow.task.repository.TaskRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class KanbanService {

    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;

    private static final List<String> STATUSES = List.of(
            "TODO",
            "IN_PROGRESS",
            "IN_REVIEW",
            "DONE",
            "BLOCKED"
    );

    @Transactional(readOnly = true)
    public KanbanBoardResponse getBoard(String projectId) {

        var context = OrganizationContextRequired.get();

        projectRepository.findByIdAndOrganization_Id(
                projectId, context.organizationId()
        ).orElseThrow(() ->
                new IllegalArgumentException("Project not found"));

        List<Task> tasks =
                taskRepository
                        .findAllByOrganization_IdAndProject_IdOrderByStatusAscPositionAsc(
                                context.organizationId(), projectId
                        );

        Map<String, List<TaskResponse>> columns = new LinkedHashMap<>();

        for (String status : STATUSES) {
            columns.put(
                    status,
                    tasks.stream()
                            .filter(task -> status.equals(task.getStatus()))
                            .map(TaskResponse::from)
                            .toList()
            );
        }

        return new KanbanBoardResponse(projectId, columns);
    }

    @Transactional
    public TaskResponse moveTask(
            String taskId,
            KanbanMoveRequest request
    ) {

        var context = OrganizationContextRequired.get();

        Task task = taskRepository
                .findByIdAndOrganization_Id(
                        taskId, context.organizationId()
                )
                .orElseThrow(() ->
                        new IllegalArgumentException("Task not found"));

        String status = request.status().toUpperCase();

        if (!STATUSES.contains(status)) {
            throw new IllegalArgumentException("Invalid task status");
        }

        boolean isManager =
                context.role() == OrganizationRole.ORG_ADMIN
                || context.role() == OrganizationRole.PROJECT_MANAGER;

        boolean isAssignee =
                task.getAssignee() != null
                && task.getAssignee().getId().equals(context.userId());

        if (!isManager && !isAssignee) {
            throw new AccessDeniedException(
                    "Only managers or the assigned team member can move this task"
            );
        }

        task.setStatus(status);
        task.setPosition(request.position());

        return TaskResponse.from(taskRepository.save(task));
    }
}
