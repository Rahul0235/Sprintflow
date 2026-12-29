package com.sprintflow.admin.dto;

import com.sprintflow.organization.entity.OrganizationMember;

import java.time.LocalDateTime;

public record MemberAdminResponse(
    String userId,
    String name,
    String email,
    String role,
    String membershipStatus,
    LocalDateTime joinedAt
) {
    public static MemberAdminResponse from(OrganizationMember member) {
        return new MemberAdminResponse(
            member.getUser().getId(),
            member.getUser().getName(),
            member.getUser().getEmail(),
            member.getRole().name(),
            member.getMembershipStatus(),
            member.getJoinedAt()
        );
    }
}