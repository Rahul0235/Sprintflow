package com.sprintflow.collaboration.repository;

import com.sprintflow.collaboration.entity.ActivityLog;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ActivityLogRepository
        extends JpaRepository<ActivityLog, String> {

    List<ActivityLog>
    findAllByOrganization_IdAndEntityTypeAndEntityIdOrderByCreatedAtDesc(
            String organizationId,
            String entityType,
            String entityId
    );

    Page<ActivityLog> findAllByOrganization_IdOrderByCreatedAtDesc(
            String organizationId,
            Pageable pageable
    );

    Page<ActivityLog>
    findAllByOrganization_IdAndEntityTypeOrderByCreatedAtDesc(
            String organizationId,
            String entityType,
            Pageable pageable
    );
}
