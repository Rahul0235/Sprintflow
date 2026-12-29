package com.sprintflow.project.service;

import com.sprintflow.common.enums.OrganizationRole;
import com.sprintflow.organization.context.OrganizationContext;
import com.sprintflow.organization.context.OrganizationContextRequired;
import com.sprintflow.organization.entity.Organization;
import com.sprintflow.project.dto.CreateProjectRequest;
import com.sprintflow.project.dto.ProjectResponse;
import com.sprintflow.project.dto.UpdateProjectRequest;
import com.sprintflow.project.entity.Project;
import com.sprintflow.project.repository.ProjectRepository;
import com.sprintflow.user.entity.User;
import com.sprintflow.user.repository.UserRepository;
import com.sprintflow.workspace.entity.Workspace;
import com.sprintflow.workspace.repository.WorkspaceRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final WorkspaceRepository workspaceRepository;
    private final UserRepository userRepository;

    private OrganizationContext context() {
        return OrganizationContextRequired.get();
    }

    private void requireManager() {
        OrganizationRole role = context().role();

        if (role != OrganizationRole.ORG_ADMIN
                && role != OrganizationRole.PROJECT_MANAGER) {
            throw new AccessDeniedException(
                    "Only organization admins and project managers can perform this action"
            );
        }
    }

    private void requireAdmin() {
        if (context().role() != OrganizationRole.ORG_ADMIN) {
            throw new AccessDeniedException(
                    "Only organization admins can delete projects"
            );
        }
    }

    private void validateDates(LocalDate startDate, LocalDate dueDate) {
        if (startDate != null && dueDate != null
                && dueDate.isBefore(startDate)) {
            throw new IllegalArgumentException(
                    "Due date cannot be before start date"
            );
        }
    }

    @Transactional
    public ProjectResponse createProject(CreateProjectRequest request) {
        requireManager();

        OrganizationContext ctx = context();

        String projectKey = request.projectKey().trim().toUpperCase();

        if (projectRepository.existsByOrganization_IdAndProjectKey(
                ctx.organizationId(), projectKey)) {
            throw new IllegalArgumentException(
                    "Project key already exists in this organization"
            );
        }

        validateDates(request.startDate(), request.dueDate());

        Workspace workspace = workspaceRepository
                .findByIdAndOrganization_Id(
                        request.workspaceId(), ctx.organizationId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Workspace not found"));

        User creator = userRepository.findById(ctx.userId())
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        Organization organization = new Organization();
        organization.setId(ctx.organizationId());

        Project project = new Project();
        project.setOrganization(organization);
        project.setWorkspace(workspace);
        project.setCreatedBy(creator);
        project.setName(request.name().trim());
        project.setProjectKey(projectKey);
        project.setDescription(request.description());
        project.setStatus("PLANNING");
        project.setStartDate(request.startDate());
        project.setDueDate(request.dueDate());

        return ProjectResponse.from(projectRepository.save(project));
    }

    @Transactional(readOnly = true)
    public List<ProjectResponse> getProjects(String workspaceId) {
        String organizationId = context().organizationId();

        List<Project> projects;

        if (workspaceId != null && !workspaceId.isBlank()) {
            workspaceRepository.findByIdAndOrganization_Id(
                    workspaceId, organizationId)
                    .orElseThrow(() ->
                            new IllegalArgumentException("Workspace not found"));

            projects = projectRepository
                    .findAllByOrganization_IdAndWorkspace_Id(
                            organizationId, workspaceId);
        } else {
            projects = projectRepository.findAllByOrganization_Id(
                    organizationId);
        }

        return projects.stream()
                .map(ProjectResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProjectResponse getProject(String projectId) {
        Project project = projectRepository
                .findByIdAndOrganization_Id(
                        projectId, context().organizationId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Project not found"));

        return ProjectResponse.from(project);
    }

    @Transactional
    public ProjectResponse updateProject(
            String projectId, UpdateProjectRequest request) {
        requireManager();

        Project project = projectRepository
                .findByIdAndOrganization_Id(
                        projectId, context().organizationId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Project not found"));

        validateDates(request.startDate(), request.dueDate());

        if (!List.of("PLANNING", "ACTIVE", "ON_HOLD", "COMPLETED",
                "CANCELLED").contains(request.status().toUpperCase())) {
            throw new IllegalArgumentException("Invalid project status");
        }

        project.setName(request.name().trim());
        project.setDescription(request.description());
        project.setStatus(request.status().toUpperCase());
        project.setStartDate(request.startDate());
        project.setDueDate(request.dueDate());

        return ProjectResponse.from(projectRepository.save(project));
    }

    @Transactional
    public void deleteProject(String projectId) {
        requireAdmin();

        Project project = projectRepository
                .findByIdAndOrganization_Id(
                        projectId, context().organizationId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Project not found"));

        projectRepository.delete(project);
    }
}
