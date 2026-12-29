package com.sprintflow.admin.service;

import com.sprintflow.admin.dto.MemberAdminResponse;
import com.sprintflow.admin.dto.UpdateMemberRoleRequest;
import com.sprintflow.collaboration.service.ActivityLogService;
import com.sprintflow.common.enums.OrganizationRole;
import com.sprintflow.organization.context.OrganizationContext;
import com.sprintflow.organization.context.OrganizationContextRequired;
import com.sprintflow.organization.entity.OrganizationMember;
import com.sprintflow.organization.repository.OrganizationMemberRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class OrganizationAdminService {

    private final OrganizationMemberRepository memberRepository;
    private final ActivityLogService activityLogService;

    private OrganizationContext requireAdmin() {

        OrganizationContext context = OrganizationContextRequired.get();

        if (context.role() != OrganizationRole.ORG_ADMIN) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Only organization admins can perform this action"
            );
        }

        return context;
    }

    private OrganizationMember findMember(
            String userId,
            String organizationId) {

        return memberRepository
            .findByOrganization_IdAndUser_Id(organizationId, userId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Organization member not found"
            ));
    }

    private void preventLastAdminRemoval(
            OrganizationMember member,
            String organizationId) {

        if (member.getRole() == OrganizationRole.ORG_ADMIN
                && "ACTIVE".equals(member.getMembershipStatus())) {

            long activeAdmins =
                memberRepository.countByOrganization_IdAndRoleAndMembershipStatus(
                    organizationId,
                    OrganizationRole.ORG_ADMIN,
                    "ACTIVE"
                );

            if (activeAdmins <= 1) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "The organization must have at least one active admin"
                );
            }
        }
    }

    @Transactional(readOnly = true)
    public List<MemberAdminResponse> getMembers() {

        OrganizationContext context = requireAdmin();

        return memberRepository
            .findAllByOrganization_Id(context.organizationId())
            .stream()
            .map(MemberAdminResponse::from)
            .toList();
    }

    @Transactional
    public MemberAdminResponse updateRole(
            String userId,
            UpdateMemberRoleRequest request) {

        OrganizationContext context = requireAdmin();

        OrganizationMember member =
            findMember(userId, context.organizationId());

        if (userId.equals(context.userId())
                && member.getRole() != request.role()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "You cannot change your own organization admin role"
            );
        }

        if (request.role() != OrganizationRole.ORG_ADMIN) {
            preventLastAdminRemoval(member, context.organizationId());
        }

        String oldRole = member.getRole().name();

        member.setRole(request.role());

        OrganizationMember saved = memberRepository.save(member);

        activityLogService.log(
            "ORGANIZATION_MEMBER",
            userId,
            "MEMBER_ROLE_UPDATED",
            "Member role changed from " + oldRole
                + " to " + request.role().name()
        );

        return MemberAdminResponse.from(saved);
    }

    @Transactional
    public MemberAdminResponse deactivateMember(String userId) {

        OrganizationContext context = requireAdmin();

        if (userId.equals(context.userId())) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "You cannot deactivate your own account membership"
            );
        }

        OrganizationMember member =
            findMember(userId, context.organizationId());

        if (!"ACTIVE".equals(member.getMembershipStatus())) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Member is already inactive"
            );
        }

        preventLastAdminRemoval(member, context.organizationId());

        member.setMembershipStatus("INACTIVE");

        OrganizationMember saved = memberRepository.save(member);

        activityLogService.log(
            "ORGANIZATION_MEMBER",
            userId,
            "MEMBER_DEACTIVATED",
            "Organization member deactivated"
        );

        return MemberAdminResponse.from(saved);
    }

    @Transactional
    public MemberAdminResponse activateMember(String userId) {

        OrganizationContext context = requireAdmin();

        OrganizationMember member =
            findMember(userId, context.organizationId());

        if ("ACTIVE".equals(member.getMembershipStatus())) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Member is already active"
            );
        }

        member.setMembershipStatus("ACTIVE");

        OrganizationMember saved = memberRepository.save(member);

        activityLogService.log(
            "ORGANIZATION_MEMBER",
            userId,
            "MEMBER_ACTIVATED",
            "Organization member activated"
        );

        return MemberAdminResponse.from(saved);
    }

    @Transactional
    public void removeMember(String userId) {

        OrganizationContext context = requireAdmin();

        if (userId.equals(context.userId())) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "You cannot remove yourself from the organization"
            );
        }

        OrganizationMember member =
            findMember(userId, context.organizationId());

        preventLastAdminRemoval(member, context.organizationId());

        memberRepository.delete(member);

        activityLogService.log(
            "ORGANIZATION_MEMBER",
            userId,
            "MEMBER_REMOVED",
            "Organization member removed"
        );
    }
}