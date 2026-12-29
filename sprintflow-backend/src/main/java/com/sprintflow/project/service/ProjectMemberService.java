package com.sprintflow.project.service;

import com.sprintflow.common.enums.OrganizationRole;
import com.sprintflow.common.enums.ProjectMemberRole;
import com.sprintflow.organization.context.OrganizationContextRequired;
import com.sprintflow.organization.repository.OrganizationMemberRepository;
import com.sprintflow.project.dto.AddProjectMemberRequest;
import com.sprintflow.project.dto.ProjectMemberResponse;
import com.sprintflow.project.entity.Project;
import com.sprintflow.project.entity.ProjectMember;
import com.sprintflow.project.repository.ProjectMemberRepository;
import com.sprintflow.project.repository.ProjectRepository;
import com.sprintflow.user.entity.User;
import com.sprintflow.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProjectMemberService {

    private final ProjectMemberRepository projectMemberRepository;
    private final ProjectRepository projectRepository;
    private final OrganizationMemberRepository organizationMemberRepository;
    private final UserRepository userRepository;

    private void requireManager() {
        OrganizationRole role = OrganizationContextRequired.get().role();

        if (role != OrganizationRole.ORG_ADMIN
                && role != OrganizationRole.PROJECT_MANAGER) {
            throw new AccessDeniedException(
                    "Only organization admins and project managers can manage project members"
            );
        }
    }

    private Project getProject(String projectId) {
        String organizationId =
                OrganizationContextRequired.get().organizationId();

        return projectRepository
                .findByIdAndOrganization_Id(projectId, organizationId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Project not found"));
    }

    @Transactional
    public ProjectMemberResponse addMember(
            String projectId,
            AddProjectMemberRequest request) {

        requireManager();

        var context = OrganizationContextRequired.get();
        Project project = getProject(projectId);

        if (request.role() == ProjectMemberRole.PROJECT_MANAGER
                && context.role() != OrganizationRole.ORG_ADMIN) {
            throw new AccessDeniedException(
                    "Only organization admins can assign project managers"
            );
        }

        if (!organizationMemberRepository.existsByOrganization_IdAndUser_Id(
                context.organizationId(), request.userId())) {
            throw new IllegalArgumentException(
                    "User is not an active member of this organization"
            );
        }

        if (projectMemberRepository.existsByProject_IdAndUser_Id(
                projectId, request.userId())) {
            throw new IllegalArgumentException(
                    "User is already assigned to this project"
            );
        }

        User user = userRepository.findById(request.userId())
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        User assignedBy = userRepository.findById(context.userId())
                .orElseThrow(() ->
                        new IllegalArgumentException("Assigning user not found"));

        ProjectMember member = new ProjectMember();
        member.setProject(project);
        member.setUser(user);
        member.setAssignedBy(assignedBy);
        member.setProjectRole(request.role());

        return ProjectMemberResponse.from(
                projectMemberRepository.save(member)
        );
    }

    @Transactional(readOnly = true)
    public List<ProjectMemberResponse> getMembers(String projectId) {
        getProject(projectId);

        return projectMemberRepository.findAllByProject_Id(projectId)
                .stream()
                .map(ProjectMemberResponse::from)
                .toList();
    }

    @Transactional
    public void removeMember(String projectId, String userId) {
        requireManager();

        getProject(projectId);

        ProjectMember member = projectMemberRepository
                .findByProject_IdAndUser_Id(projectId, userId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Project member not found"));

        projectMemberRepository.delete(member);
    }
}
