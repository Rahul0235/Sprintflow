package com.sprintflow.organization.service;

import com.sprintflow.organization.context.OrganizationContext;
import com.sprintflow.organization.repository.OrganizationMemberRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class OrganizationContextService {

    private final OrganizationMemberRepository organizationMemberRepository;

    @Transactional(readOnly = true)
    public OrganizationContext getContext(
            String userId,
            String organizationId
    ) {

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
                membership.getRole()
        );
    }
}
