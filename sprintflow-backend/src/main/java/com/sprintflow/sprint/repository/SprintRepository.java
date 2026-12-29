package com.sprintflow.sprint.repository;

import com.sprintflow.sprint.entity.Sprint;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SprintRepository extends JpaRepository<Sprint, String> {

        List<Sprint> findAllByOrganization_IdAndProject_IdOrderByCreatedAtDesc(
                        String organizationId, String projectId);

        List<Sprint> findAllByOrganization_Id(String organizationId);

        Optional<Sprint> findByIdAndOrganization_Id(
                        String sprintId, String organizationId);

        boolean existsByProject_IdAndStatus(
                        String projectId, String status);

        long countByOrganization_Id(String organizationId);

        long countByOrganization_IdAndStatus(
                        String organizationId,
                        String status);
}
