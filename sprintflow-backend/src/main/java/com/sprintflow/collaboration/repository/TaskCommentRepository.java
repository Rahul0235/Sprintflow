package com.sprintflow.collaboration.repository;

import com.sprintflow.collaboration.entity.TaskComment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TaskCommentRepository
        extends JpaRepository<TaskComment, String> {

    List<TaskComment> findAllByOrganization_IdAndTask_IdOrderByCreatedAtAsc(
        String organizationId,
        String taskId
    );

    Optional<TaskComment> findByIdAndOrganization_Id(
        String id,
        String organizationId
    );
}