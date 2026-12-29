package com.sprintflow.organization.dto;

import com.sprintflow.common.enums.InvitationStatus;
import com.sprintflow.common.enums.OrganizationRole;
import com.sprintflow.organization.entity.Invitation;

import java.time.LocalDateTime;

public record InvitationResponse(
    String id,
    String organizationId,
    String email,
    OrganizationRole role,
    InvitationStatus status,
    LocalDateTime expiresAt,
    LocalDateTime createdAt
) {
    public static InvitationResponse from(Invitation invitation) {
        return new InvitationResponse(
            invitation.getId(),
            invitation.getOrganization().getId(),
            invitation.getEmail(),
            invitation.getRole(),
            invitation.getInvitationStatus(),
            invitation.getExpiresAt(),
            invitation.getCreatedAt()
        );
    }
}
