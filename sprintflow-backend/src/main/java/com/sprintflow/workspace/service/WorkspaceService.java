package com.sprintflow.workspace.service;

import com.sprintflow.common.enums.OrganizationRole;
import com.sprintflow.organization.context.OrganizationContext;
import com.sprintflow.organization.context.OrganizationContextRequired;
import com.sprintflow.organization.entity.Organization;
import com.sprintflow.user.entity.User;
import com.sprintflow.user.repository.UserRepository;
import com.sprintflow.workspace.entity.Workspace;
import com.sprintflow.workspace.repository.WorkspaceRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class WorkspaceService {

    private final WorkspaceRepository workspaceRepository;
    private final UserRepository userRepository;

    // Only ORG_ADMIN can create workspaces
    @Transactional
    public Workspace createWorkspace(String name, String description) {

        requireOrgAdmin();

        OrganizationContext context = OrganizationContextRequired.get();

        String organizationId = context.organizationId();
        String userId = context.userId();

        if (workspaceRepository.existsByNameAndOrganization_Id(
                name, organizationId)) {
            throw new IllegalArgumentException(
                    "Workspace with this name already exists"
            );
        }

        Workspace workspace = new Workspace();

        Organization organization = new Organization();
        organization.setId(organizationId);

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        workspace.setOrganization(organization);
        workspace.setCreatedBy(user);
        workspace.setName(name);
        workspace.setDescription(description);

        return workspaceRepository.save(workspace);
    }

    // All organization members can view workspaces
    @Transactional(readOnly = true)
    public List<Workspace> getWorkspaces() {

        OrganizationContext context = OrganizationContextRequired.get();

        return workspaceRepository.findAllByOrganization_Id(
                context.organizationId()
        );
    }

    // All organization members can view a workspace
    @Transactional(readOnly = true)
    public Workspace getWorkspaceById(String workspaceId) {

        OrganizationContext context = OrganizationContextRequired.get();

        return workspaceRepository
                .findByIdAndOrganization_Id(
                        workspaceId,
                        context.organizationId()
                )
                .orElseThrow(() ->
                        new IllegalArgumentException("Workspace not found")
                );
    }

    // Only ORG_ADMIN can update workspaces
    @Transactional
    public Workspace updateWorkspace(
            String workspaceId,
            String name,
            String description
    ) {

        requireOrgAdmin();

        OrganizationContext context = OrganizationContextRequired.get();

        Workspace workspace = workspaceRepository
                .findByIdAndOrganization_Id(
                        workspaceId,
                        context.organizationId()
                )
                .orElseThrow(() ->
                        new IllegalArgumentException("Workspace not found")
                );

        if (!workspace.getName().equals(name)
                && workspaceRepository.existsByNameAndOrganization_Id(
                        name, context.organizationId())) {
            throw new IllegalArgumentException(
                    "Workspace with this name already exists"
            );
        }

        workspace.setName(name);
        workspace.setDescription(description);

        return workspaceRepository.save(workspace);
    }

    // Only ORG_ADMIN can delete workspaces
    @Transactional
    public void deleteWorkspace(String workspaceId) {

        requireOrgAdmin();

        OrganizationContext context = OrganizationContextRequired.get();

        Workspace workspace = workspaceRepository
                .findByIdAndOrganization_Id(
                        workspaceId,
                        context.organizationId()
                )
                .orElseThrow(() ->
                        new IllegalArgumentException("Workspace not found")
                );

        workspaceRepository.delete(workspace);
    }

    // Permission check
    private void requireOrgAdmin() {

        var context = OrganizationContextRequired.get();

        if (context.role() != OrganizationRole.ORG_ADMIN) {
            throw new AccessDeniedException(
                    "Only organization admins can perform this action"
            );
        }
    }
}
