package com.sprintflow.task.repository;

import com.sprintflow.task.entity.Task;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;


@Repository
public interface TaskRepository extends JpaRepository<Task, String> {

        List<Task> findAllByOrganization_IdAndProject_IdOrderByStatusAscPositionAsc(
                        String organizationId,
                        String projectId);

        List<Task> findAllByOrganization_Id(String organizationId);

        List<Task> findAllByOrganization_IdAndProject_Id(
                        String organizationId,
                        String projectId);

        List<Task> findAllByOrganization_IdAndProject_IdAndStatus(
                        String organizationId,
                        String projectId,
                        String status);

        List<Task> findAllByOrganization_IdAndAssignee_Id(
                        String organizationId,
                        String userId);

        Optional<Task> findByIdAndOrganization_Id(
                        String taskId,
                        String organizationId);

        boolean existsByIdAndOrganization_Id(
                        String id,
                        String organizationId);

        // Dashboard counts

        long countByOrganization_Id(String organizationId);

        long countByOrganization_IdAndStatus(
                        String organizationId,
                        String status);

        long countByOrganization_IdAndPriority(
                        String organizationId,
                        String priority);

        // Project analytics

        long countByOrganization_IdAndProject_Id(
                        String organizationId,
                        String projectId);

        long countByOrganization_IdAndProject_IdAndStatus(
                        String organizationId,
                        String projectId,
                        String status);

        @Query("""
                        SELECT COUNT(t)
                        FROM Task t
                        WHERE t.organization.id = :organizationId
                          AND t.project.id = :projectId
                          AND t.dueDate < :today
                          AND t.status <> 'DONE'
                        """)
        long countOverdueTasks(
                        @Param("organizationId") String organizationId,
                        @Param("projectId") String projectId,
                        @Param("today") LocalDate today);

        long countByOrganization_IdAndSprint_Id(
                        String organizationId,
                        String sprintId);

        long countByOrganization_IdAndSprint_IdAndStatus(
                        String organizationId,
                        String sprintId,
                        String status);

        long countByOrganization_IdAndAssignee_Id(
                        String organizationId,
                        String userId);

        long countByOrganization_IdAndAssignee_IdAndStatus(
                        String organizationId,
                        String userId,
                        String status);

        @Query("""
                            SELECT COUNT(t)
                            FROM Task t
                            WHERE t.organization.id = :organizationId
                              AND t.assignee.id = :userId
                              AND t.dueDate < :today
                              AND t.status <> 'DONE'
                        """)
        long countOverdueTasksByAssignee(
                        @Param("organizationId") String organizationId,
                        @Param("userId") String userId,
                        @Param("today") LocalDate today);
}
