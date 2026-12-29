package com.sprintflow.subscription.repository;

import com.sprintflow.subscription.entity.OrganizationSubscription;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface OrganizationSubscriptionRepository
        extends JpaRepository<OrganizationSubscription, String> {

    Optional<OrganizationSubscription>
    findFirstByOrganization_IdAndStatusOrderByCreatedAtDesc(
        String organizationId,
        String status
    );

    Optional<OrganizationSubscription>
    findFirstByOrganization_IdOrderByCreatedAtDesc(
        String organizationId
    );

    boolean existsByOrganization_IdAndStatus(
        String organizationId,
        String status
    );
}