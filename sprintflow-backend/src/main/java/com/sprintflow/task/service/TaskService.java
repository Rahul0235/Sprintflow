package com.sprintflow.task.service;

import com.sprintflow.collaboration.service.ActivityLogService;
import com.sprintflow.collaboration.service.NotificationService;
import com.sprintflow.common.enums.OrganizationRole;
import com.sprintflow.organization.context.OrganizationContextRequired;
import com.sprintflow.organization.entity.Organization;
import com.sprintflow.organization.repository.OrganizationMemberRepository;
import com.sprintflow.project.entity.Project;
import com.sprintflow.project.repository.ProjectRepository;
import com.sprintflow.task.dto.CreateTaskRequest;
import com.sprintflow.task.dto.TaskResponse;
import com.sprintflow.task.dto.UpdateTaskRequest;
import com.sprintflow.task.entity.Task;
import com.sprintflow.task.repository.TaskRepository;
import com.sprintflow.user.entity.User;
import com.sprintflow.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final OrganizationMemberRepository organizationMemberRepository;
    private final ActivityLogService activityLogService;
    private final NotificationService notificationService;

    private static final Set<String> STATUSES =
            Set.of("TODO", "IN_PROGRESS", "IN_REVIEW", "DONE", "BLOCKED");

    private static final Set<String> PRIORITIES =
            Set.of("LOW", "MEDIUM", "HIGH", "URGENT");

    private void requireManager() {
        var role = OrganizationContextRequired.get().role();

        if (role != OrganizationRole.ORG_ADMIN
                && role != OrganizationRole.PROJECT_MANAGER) {
            throw new AccessDeniedException(
                    "Only organization admins and project managers can manage tasks"
            );
        }
    }

    private String organizationId() {
        return OrganizationContextRequired.get().organizationId();
    }

    private Task findTask(String taskId) {
        return taskRepository.findByIdAndOrganization_Id(
                taskId, organizationId()
        ).orElseThrow(() ->
                new IllegalArgumentException("Task not found"));
    }

    private User validateAssignee(String assigneeId) {
        if (assigneeId == null || assigneeId.isBlank()) {
            return null;
        }

        if (!organizationMemberRepository.existsByOrganization_IdAndUser_Id(
                organizationId(), assigneeId)) {
            throw new IllegalArgumentException(
                    "Assignee is not a member of this organization"
            );
        }

        return userRepository.findById(assigneeId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Assignee not found"));
    }

    @Transactional
    public TaskResponse createTask(CreateTaskRequest request) {
        requireManager();

        String orgId = organizationId();

        Project project = projectRepository
                .findByIdAndOrganization_Id(request.projectId(), orgId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Project not found"));

        User creator = userRepository.findById(
                OrganizationContextRequired.get().userId()
        ).orElseThrow(() ->
                new IllegalArgumentException("User not found"));

        String priority = request.priority() == null
                ? "MEDIUM" : request.priority().toUpperCase();

        if (!PRIORITIES.contains(priority)) {
            throw new IllegalArgumentException("Invalid task priority");
        }

        Task task = new Task();

        Organization organization = new Organization();
        organization.setId(orgId);

        task.setOrganization(organization);
        task.setProject(project);
        task.setCreatedBy(creator);
        task.setTitle(request.title().trim());
        task.setDescription(request.description());
        task.setPriority(priority);
        task.setStatus("TODO");
        task.setAssignee(validateAssignee(request.assigneeId()));
        task.setDueDate(request.dueDate());

        Task savedTask = taskRepository.save(task);

        // Activity log
        activityLogService.log(
                "TASK",
                savedTask.getId(),
                "TASK_CREATED",
                "Task created: " + savedTask.getTitle()
        );

        // Assignment notification
        if (savedTask.getAssignee() != null
                && !savedTask.getAssignee().getId().equals(creator.getId())) {

            notificationService.create(
                    savedTask.getAssignee().getId(),
                    "TASK_ASSIGNED",
                    "New task assigned",
                    "You have been assigned task: " + savedTask.getTitle(),
                    "TASK",
                    savedTask.getId()
            );
        }

        return TaskResponse.from(savedTask);
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> getTasks(
            String projectId, String status, String assigneeId) {

        String orgId = organizationId();
        List<Task> tasks;

        if (projectId != null && !projectId.isBlank()) {

            projectRepository.findByIdAndOrganization_Id(projectId, orgId)
                    .orElseThrow(() ->
                            new IllegalArgumentException("Project not found"));

            if (status != null && !status.isBlank()) {
                String normalizedStatus = status.toUpperCase();

                if (!STATUSES.contains(normalizedStatus)) {
                    throw new IllegalArgumentException("Invalid task status");
                }

                tasks = taskRepository
                        .findAllByOrganization_IdAndProject_IdAndStatus(
                                orgId, projectId, normalizedStatus);
            } else {
                tasks = taskRepository
                        .findAllByOrganization_IdAndProject_Id(orgId, projectId);
            }

        } else if (assigneeId != null && !assigneeId.isBlank()) {

            tasks = taskRepository.findAllByOrganization_IdAndAssignee_Id(
                    orgId, assigneeId);

        } else {
            tasks = taskRepository.findAllByOrganization_Id(orgId);
        }

        return tasks.stream().map(TaskResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public TaskResponse getTask(String taskId) {
        return TaskResponse.from(findTask(taskId));
    }

    @Transactional
    public TaskResponse updateTask(
            String taskId, UpdateTaskRequest request) {

        requireManager();

        Task task = findTask(taskId);

        // Capture previous assignee before updating
        String previousAssigneeId = task.getAssignee() == null
                ? null : task.getAssignee().getId();

        String status = request.status().toUpperCase();
        String priority = request.priority().toUpperCase();

        if (!STATUSES.contains(status)) {
            throw new IllegalArgumentException("Invalid task status");
        }

        if (!PRIORITIES.contains(priority)) {
            throw new IllegalArgumentException("Invalid task priority");
        }

        task.setTitle(request.title().trim());
        task.setDescription(request.description());
        task.setStatus(status);
        task.setPriority(priority);
        task.setAssignee(validateAssignee(request.assigneeId()));
        task.setDueDate(request.dueDate());

        Task savedTask = taskRepository.save(task);

        // Activity log
        activityLogService.log(
                "TASK",
                savedTask.getId(),
                "TASK_UPDATED",
                "Task details updated"
        );

        // Notify only when the assignee changes
        String newAssigneeId = savedTask.getAssignee() == null
                ? null : savedTask.getAssignee().getId();

        if (newAssigneeId != null
                && !newAssigneeId.equals(previousAssigneeId)
                && !newAssigneeId.equals(
                        OrganizationContextRequired.get().userId())) {

            notificationService.create(
                    newAssigneeId,
                    "TASK_ASSIGNED",
                    "Task assigned to you",
                    "You have been assigned task: " + savedTask.getTitle(),
                    "TASK",
                    savedTask.getId()
            );
        }

        return TaskResponse.from(savedTask);
    }

    @Transactional
    public void deleteTask(String taskId) {
        requireManager();

        Task task = findTask(taskId);

        activityLogService.log(
                "TASK",
                task.getId(),
                "TASK_DELETED",
                "Task deleted: " + task.getTitle()
        );

        taskRepository.delete(task);
    }
}
