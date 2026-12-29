
package com.sprintflow.collaboration.service;

import com.sprintflow.collaboration.dto.ActivityLogResponse;
import com.sprintflow.collaboration.entity.ActivityLog;
import com.sprintflow.collaboration.repository.ActivityLogRepository;
import com.sprintflow.organization.context.OrganizationContext;
import com.sprintflow.organization.context.OrganizationContextRequired;
import com.sprintflow.organization.entity.Organization;
import com.sprintflow.organization.repository.OrganizationRepository;
import com.sprintflow.user.entity.User;
import com.sprintflow.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ActivityLogService {

    private final ActivityLogRepository activityLogRepository;
    private final OrganizationRepository organizationRepository;
    private final UserRepository userRepository;

    @Transactional
    public void log(
            String entityType,
            String entityId,
            String action,
            String details) {

        OrganizationContext context = OrganizationContextRequired.get();

        Organization organization = organizationRepository
            .findById(context.organizationId())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Organization not found"
            ));

        User actor = userRepository.findById(context.userId())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "User not found"
            ));

        ActivityLog log = new ActivityLog();
        log.setId(java.util.UUID.randomUUID().toString());
        log.setOrganization(organization);
        log.setActor(actor);
        log.setEntityType(entityType);
        log.setEntityId(entityId);
        log.setAction(action);
        log.setDetails(details);

        activityLogRepository.save(log);
    }

    // Existing entity-specific activity API
    @Transactional(readOnly = true)
    public List<ActivityLogResponse> getActivity(
            String entityType,
            String entityId) {

        OrganizationContext context = OrganizationContextRequired.get();

        return activityLogRepository
            .findAllByOrganization_IdAndEntityTypeAndEntityIdOrderByCreatedAtDesc(
                context.organizationId(),
                entityType,
                entityId
            )
            .stream()
            .map(ActivityLogResponse::from)
            .toList();
    }

    // New organization-wide activity timeline
    @Transactional(readOnly = true)
    public Page<ActivityLogResponse> getOrganizationActivity(
            String entityType,
            int page,
            int size) {

        OrganizationContext context = OrganizationContextRequired.get();

        if (page < 0) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Page cannot be negative"
            );
        }

        if (size < 1 || size > 100) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Page size must be between 1 and 100"
            );
        }

        PageRequest pageable = PageRequest.of(page, size);

        Page<ActivityLog> activityPage;

        if (entityType != null && !entityType.isBlank()) {
            activityPage =
                activityLogRepository
                    .findAllByOrganization_IdAndEntityTypeOrderByCreatedAtDesc(
                        context.organizationId(),
                        entityType.toUpperCase(),
                        pageable
                    );
        } else {
            activityPage =
                activityLogRepository
                    .findAllByOrganization_IdOrderByCreatedAtDesc(
                        context.organizationId(),
                        pageable
                    );
        }

        return activityPage.map(ActivityLogResponse::from);
    }
}
