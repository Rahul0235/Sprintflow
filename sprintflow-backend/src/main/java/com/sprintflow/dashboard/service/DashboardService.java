package com.sprintflow.dashboard.service;

import com.sprintflow.dashboard.dto.DashboardResponse;
import com.sprintflow.dashboard.dto.ProjectAnalyticsResponse;
import com.sprintflow.dashboard.dto.SprintAnalyticsResponse;
import com.sprintflow.dashboard.dto.TeamWorkloadResponse;
import com.sprintflow.organization.context.OrganizationContextRequired;
import com.sprintflow.organization.entity.OrganizationMember;
import com.sprintflow.organization.repository.OrganizationMemberRepository;
import com.sprintflow.project.entity.Project;
import com.sprintflow.project.repository.ProjectRepository;
import com.sprintflow.sprint.entity.Sprint;
import com.sprintflow.sprint.repository.SprintRepository;
import com.sprintflow.task.repository.TaskRepository;
import com.sprintflow.user.entity.User;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;
    private final SprintRepository sprintRepository;
    private final OrganizationMemberRepository organizationMemberRepository;

    // Overall dashboard statistics

    @Transactional(readOnly = true)
    public DashboardResponse getDashboard() {

        String organizationId =
                OrganizationContextRequired.get().organizationId();

        long totalProjects =
                projectRepository.countByOrganization_Id(organizationId);

        long totalTasks =
                taskRepository.countByOrganization_Id(organizationId);

        long todo = taskRepository
                .countByOrganization_IdAndStatus(organizationId, "TODO");

        long inProgress = taskRepository
                .countByOrganization_IdAndStatus(organizationId, "IN_PROGRESS");

        long inReview = taskRepository
                .countByOrganization_IdAndStatus(organizationId, "IN_REVIEW");

        long completed = taskRepository
                .countByOrganization_IdAndStatus(organizationId, "DONE");

        long blocked = taskRepository
                .countByOrganization_IdAndStatus(organizationId, "BLOCKED");

        long low = taskRepository
                .countByOrganization_IdAndPriority(organizationId, "LOW");

        long medium = taskRepository
                .countByOrganization_IdAndPriority(organizationId, "MEDIUM");

        long high = taskRepository
                .countByOrganization_IdAndPriority(organizationId, "HIGH");

        long urgent = taskRepository
                .countByOrganization_IdAndPriority(organizationId, "URGENT");

        long totalSprints =
                sprintRepository.countByOrganization_Id(organizationId);

        long activeSprints =
                sprintRepository.countByOrganization_IdAndStatus(
                        organizationId, "ACTIVE");

        long completedSprints =
                sprintRepository.countByOrganization_IdAndStatus(
                        organizationId, "COMPLETED");

        Map<String, Long> statusSummary = Map.of(
                "TODO", todo,
                "IN_PROGRESS", inProgress,
                "IN_REVIEW", inReview,
                "DONE", completed,
                "BLOCKED", blocked
        );

        Map<String, Long> prioritySummary = Map.of(
                "LOW", low,
                "MEDIUM", medium,
                "HIGH", high,
                "URGENT", urgent
        );

        return new DashboardResponse(
                totalProjects,
                totalTasks,
                todo,
                inProgress,
                inReview,
                completed,
                blocked,
                low,
                medium,
                high,
                urgent,
                totalSprints,
                activeSprints,
                completedSprints,
                statusSummary,
                prioritySummary
        );
    }

    // Project-wise analytics

    @Transactional(readOnly = true)
    public List<ProjectAnalyticsResponse> getProjectAnalytics() {

        String organizationId =
                OrganizationContextRequired.get().organizationId();

        List<Project> projects =
                projectRepository.findAllByOrganization_Id(organizationId);

        return projects.stream()
                .map(project -> {

                    String projectId = project.getId();

                    long total = taskRepository
                            .countByOrganization_IdAndProject_Id(
                                    organizationId,
                                    projectId
                            );

                    long completed = taskRepository
                            .countByOrganization_IdAndProject_IdAndStatus(
                                    organizationId,
                                    projectId,
                                    "DONE"
                            );

                    long inProgress = taskRepository
                            .countByOrganization_IdAndProject_IdAndStatus(
                                    organizationId,
                                    projectId,
                                    "IN_PROGRESS"
                            );

                    long overdue = taskRepository.countOverdueTasks(
                            organizationId,
                            projectId,
                            LocalDate.now()
                    );

                    double completionPercentage = total == 0
                            ? 0.0
                            : Math.round(
                                    (completed * 10000.0) / total
                            ) / 100.0;

                    return new ProjectAnalyticsResponse(
                            projectId,
                            project.getName(),
                            project.getProjectKey(),
                            total,
                            completed,
                            inProgress,
                            overdue,
                            completionPercentage
                    );
                })
                .toList();
    }

    @Transactional(readOnly = true)
public List<SprintAnalyticsResponse> getSprintAnalytics() {

    String organizationId =
            OrganizationContextRequired.get().organizationId();

    List<Sprint> sprints =
            sprintRepository.findAllByOrganization_Id(organizationId);

    return sprints.stream().map(sprint -> {

        long total = taskRepository
                .countByOrganization_IdAndSprint_Id(
                        organizationId, sprint.getId()
                );

        long completed = taskRepository
                .countByOrganization_IdAndSprint_IdAndStatus(
                        organizationId, sprint.getId(), "DONE"
                );

        long pending = total - completed;

        double percentage = total == 0
                ? 0.0
                : Math.round((completed * 10000.0) / total) / 100.0;

        return new SprintAnalyticsResponse(
                sprint.getId(),
                sprint.getProject().getId(),
                sprint.getName(),
                sprint.getStatus(),
                sprint.getStartDate(),
                sprint.getEndDate(),
                total,
                completed,
                pending,
                percentage
        );

    }).toList();
}

@Transactional(readOnly = true)
public List<TeamWorkloadResponse> getTeamWorkload() {

    String organizationId =
            OrganizationContextRequired.get().organizationId();

    List<OrganizationMember> members =
            organizationMemberRepository.findAllByOrganization_Id(
                    organizationId
            );

    List<TeamWorkloadResponse> result = new ArrayList<>();

    for (OrganizationMember member : members) {

        if (!"ACTIVE".equals(member.getMembershipStatus())) {
            continue;
        }

        User user = member.getUser();
        String userId = user.getId();

        long total = taskRepository
                .countByOrganization_IdAndAssignee_Id(
                        organizationId, userId
                );

        long completed = taskRepository
                .countByOrganization_IdAndAssignee_IdAndStatus(
                        organizationId, userId, "DONE"
                );

        long overdue = taskRepository.countOverdueTasksByAssignee(
                organizationId,
                userId,
                LocalDate.now()
        );

        result.add(new TeamWorkloadResponse(
                userId,
                user.getName(),
                user.getEmail(),
                total,
                completed,
                total - completed,
                overdue
        ));
    }

    return result;
}
}
