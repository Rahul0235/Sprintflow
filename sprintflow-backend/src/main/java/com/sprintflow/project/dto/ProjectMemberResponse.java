
package com.sprintflow.project.dto;

import com.sprintflow.project.entity.ProjectMember;
import com.sprintflow.common.enums.ProjectMemberRole;

import java.time.LocalDateTime;

public record ProjectMemberResponse(
    String id,
    String projectId,
    String userId,
    String userName,
    String email,
    ProjectMemberRole role,
    LocalDateTime assignedAt
) {
    public static ProjectMemberResponse from(ProjectMember member) {
        return new ProjectMemberResponse(
            member.getId(),
            member.getProject().getId(),
            member.getUser().getId(),
            member.getUser().getName(),
            member.getUser().getEmail(),
            member.getProjectRole(),
            member.getCreatedAt()
        );
    }
}
