
package com.sprintflow.organization.service;

import com.sprintflow.common.enums.PlatformRole;
import com.sprintflow.organization.context.OrganizationContext;
import com.sprintflow.organization.repository.OrganizationMemberRepository;
import com.sprintflow.organization.repository.OrganizationRepository;
import com.sprintflow.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class OrganizationContextService {

    private final OrganizationMemberRepository organizationMemberRepository;
    private final OrganizationRepository organizationRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public OrganizationContext getContext(
            String userId,
            String organizationId
    ) {

        var user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found")
                );

        // Validate that the requested organization exists.
        organizationRepository.findById(organizationId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Organization not found"
                        )
                );

        // Super Admin does not require organization membership.
        if (user.getPlatformRole() == PlatformRole.SUPER_ADMIN) {

            return new OrganizationContext(
                    userId,
                    organizationId,
                    null,
                    true
            );
        }

        // Normal users must have active organization membership.
        var membership = organizationMemberRepository
                .findByOrganization_IdAndUser_Id(
                        organizationId,
                        userId
                )
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "You are not a member of this organization"
                        )
                );

        if (!"ACTIVE".equals(membership.getMembershipStatus())) {
            throw new IllegalArgumentException(
                    "Your organization membership is not active"
            );
        }

        return new OrganizationContext(
                userId,
                organizationId,
                membership.getRole(),
                false
        );
    }
}
