package com.sprintflow.project.repository;

import com.sprintflow.project.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProjectRepository extends JpaRepository<Project, String> {

    List<Project> findAllByOrganization_IdAndWorkspace_Id(
            String organizationId, String workspaceId);

    List<Project> findAllByOrganization_Id(String organizationId);

    Optional<Project> findByIdAndOrganization_Id(
            String projectId, String organizationId);

    boolean existsByOrganization_IdAndProjectKey(
            String organizationId, String projectKey);

    long countByOrganization_Id(String organizationId);
}
