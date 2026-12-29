package com.sprintflow.organization.service;

import com.sprintflow.collaboration.service.ActivityLogService;
import com.sprintflow.common.enums.OrganizationRole;
import com.sprintflow.organization.context.OrganizationContext;
import com.sprintflow.organization.context.OrganizationContextRequired;
import com.sprintflow.organization.dto.OrganizationSettingsResponse;
import com.sprintflow.organization.dto.UpdateOrganizationSettingsRequest;
import com.sprintflow.organization.entity.Organization;
import com.sprintflow.organization.repository.OrganizationRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class OrganizationSettingsService {

    private final OrganizationRepository organizationRepository;
    private final ActivityLogService activityLogService;

    private OrganizationContext requireContext() {
        return OrganizationContextRequired.get();
    }

    private Organization findCurrentOrganization(String organizationId) {
        return organizationRepository.findById(organizationId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Organization not found"
            ));
    }

    @Transactional(readOnly = true)
    public OrganizationSettingsResponse getSettings() {

        OrganizationContext context = requireContext();

        Organization organization =
            findCurrentOrganization(context.organizationId());

        return OrganizationSettingsResponse.from(organization);
    }

    @Transactional
    public OrganizationSettingsResponse updateSettings(
            UpdateOrganizationSettingsRequest request) {

        OrganizationContext context = requireContext();

        if (context.role() != OrganizationRole.ORG_ADMIN) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Only organization admins can update organization settings"
            );
        }

        Organization organization =
            findCurrentOrganization(context.organizationId());

        organization.setName(request.name().trim());
        organization.setDescription(
            request.description() == null
                ? null
                : request.description().trim()
        );

        Organization saved = organizationRepository.save(organization);

        activityLogService.log(
            "ORGANIZATION",
            saved.getId(),
            "ORGANIZATION_SETTINGS_UPDATED",
            "Organization profile settings updated"
        );

        return OrganizationSettingsResponse.from(saved);
    }
}