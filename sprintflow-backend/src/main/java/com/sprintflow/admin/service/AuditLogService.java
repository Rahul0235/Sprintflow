package com.sprintflow.admin.service;

import com.sprintflow.collaboration.dto.ActivityLogResponse;
import com.sprintflow.collaboration.repository.ActivityLogRepository;
import com.sprintflow.common.enums.OrganizationRole;
import com.sprintflow.organization.context.OrganizationContextRequired;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final ActivityLogRepository activityLogRepository;

    private String requireAdmin() {

        var context = OrganizationContextRequired.get();

        // Super Admin can view audit logs for the selected organization.
        if (context.superAdmin()) {
            return context.organizationId();
        }

        // Normal organization users must be ORG_ADMIN.
        if (context.role() != OrganizationRole.ORG_ADMIN) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only organization admins can view audit logs"
            );
        }

        return context.organizationId();
    }

    @Transactional(readOnly = true)
    public Page<ActivityLogResponse> getAuditLogs(
            int page,
            int size,
            String entityType) {

        String organizationId = requireAdmin();

        if (page < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Page cannot be negative"
            );
        }

        if (size < 1 || size > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Page size must be between 1 and 100"
            );
        }

        PageRequest pageable = PageRequest.of(
                page,
                size,
                Sort.by(Sort.Direction.DESC, "createdAt")
        );

        if (entityType != null && !entityType.isBlank()) {

            return activityLogRepository
                    .findAllByOrganization_IdAndEntityTypeOrderByCreatedAtDesc(
                            organizationId,
                            entityType.trim().toUpperCase(),
                            pageable
                    )
                    .map(ActivityLogResponse::from);
        }

        return activityLogRepository
                .findAllByOrganization_IdOrderByCreatedAtDesc(
                        organizationId,
                        pageable
                )
                .map(ActivityLogResponse::from);
    }
}
