package com.sprintflow.sprint.service;

import com.sprintflow.common.enums.OrganizationRole;
import com.sprintflow.organization.context.OrganizationContextRequired;
import com.sprintflow.organization.entity.Organization;
import com.sprintflow.project.repository.ProjectRepository;
import com.sprintflow.sprint.dto.CreateSprintRequest;
import com.sprintflow.sprint.dto.SprintResponse;
import com.sprintflow.sprint.entity.Sprint;
import com.sprintflow.sprint.repository.SprintRepository;
import com.sprintflow.task.entity.Task;
import com.sprintflow.task.repository.TaskRepository;
import com.sprintflow.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SprintService {

    private final SprintRepository sprintRepository;
    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    private String orgId() {
        return OrganizationContextRequired.get().organizationId();
    }

    private void requireManager() {
        var role = OrganizationContextRequired.get().role();

        if (role != OrganizationRole.ORG_ADMIN
                && role != OrganizationRole.PROJECT_MANAGER) {
            throw new AccessDeniedException(
                    "Only managers can manage sprints");
        }
    }

    @Transactional
    public SprintResponse create(CreateSprintRequest request) {
        requireManager();

        if (request.endDate().isBefore(request.startDate())) {
            throw new IllegalArgumentException(
                    "Sprint end date cannot be before start date");
        }

        var project = projectRepository
                .findByIdAndOrganization_Id(request.projectId(), orgId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Project not found"));

        var user = userRepository.findById(
                OrganizationContextRequired.get().userId())
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        Sprint sprint = new Sprint();

        Organization organization = new Organization();
        organization.setId(orgId());

        sprint.setOrganization(organization);
        sprint.setProject(project);
        sprint.setCreatedBy(user);
        sprint.setName(request.name().trim());
        sprint.setGoal(request.goal());
        sprint.setStartDate(request.startDate());
        sprint.setEndDate(request.endDate());
        sprint.setStatus("PLANNED");

        return SprintResponse.from(sprintRepository.save(sprint));
    }

    @Transactional(readOnly = true)
    public List<SprintResponse> getAll(String projectId) {
        projectRepository.findByIdAndOrganization_Id(projectId, orgId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Project not found"));

        return sprintRepository
                .findAllByOrganization_IdAndProject_IdOrderByCreatedAtDesc(
                        orgId(), projectId)
                .stream()
                .map(SprintResponse::from)
                .toList();
    }

    @Transactional
    public SprintResponse start(String sprintId) {
        requireManager();

        Sprint sprint = findSprint(sprintId);

        if (!"PLANNED".equals(sprint.getStatus())) {
            throw new IllegalArgumentException(
                    "Only planned sprints can be started");
        }

        if (sprintRepository.existsByProject_IdAndStatus(
                sprint.getProject().getId(), "ACTIVE")) {
            throw new IllegalArgumentException(
                    "Another sprint is already active in this project");
        }

        sprint.setStatus("ACTIVE");

        return SprintResponse.from(sprintRepository.save(sprint));
    }

    @Transactional
    public SprintResponse complete(String sprintId) {
        requireManager();

        Sprint sprint = findSprint(sprintId);

        if (!"ACTIVE".equals(sprint.getStatus())) {
            throw new IllegalArgumentException(
                    "Only active sprints can be completed");
        }

        sprint.setStatus("COMPLETED");

        return SprintResponse.from(sprintRepository.save(sprint));
    }

    @Transactional
    public Task assignTask(String sprintId, String taskId) {
        requireManager();

        Sprint sprint = findSprint(sprintId);

        if (!"PLANNED".equals(sprint.getStatus())
                && !"ACTIVE".equals(sprint.getStatus())) {
            throw new IllegalArgumentException(
                    "Tasks can only be assigned to planned or active sprints");
        }

        Task task = taskRepository
                .findByIdAndOrganization_Id(taskId, orgId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Task not found"));

        if (!task.getProject().getId().equals(sprint.getProject().getId())) {
            throw new IllegalArgumentException(
                    "Task and sprint must belong to the same project");
        }

        task.setSprint(sprint);

        return taskRepository.save(task);
    }

    @Transactional
    public Task removeTask(String sprintId, String taskId) {
        requireManager();

        Sprint sprint = findSprint(sprintId);

        Task task = taskRepository
                .findByIdAndOrganization_Id(taskId, orgId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Task not found"));

        if (task.getSprint() == null
                || !task.getSprint().getId().equals(sprint.getId())) {
            throw new IllegalArgumentException(
                    "Task is not assigned to this sprint");
        }

        task.setSprint(null);

        return taskRepository.save(task);
    }

    private Sprint findSprint(String sprintId) {
        return sprintRepository
                .findByIdAndOrganization_Id(sprintId, orgId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Sprint not found"));
    }
}
