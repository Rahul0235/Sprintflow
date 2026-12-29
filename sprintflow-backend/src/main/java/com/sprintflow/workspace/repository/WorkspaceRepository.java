package com.sprintflow.workspace.repository;

import com.sprintflow.workspace.entity.Workspace;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WorkspaceRepository extends JpaRepository<Workspace, String> {

    List<Workspace> findAllByOrganization_Id(String organizationId);

    Optional<Workspace> findByIdAndOrganization_Id(
            String workspaceId,
            String organizationId
    );

    boolean existsByNameAndOrganization_Id(
            String name,
            String organizationId
    );
}