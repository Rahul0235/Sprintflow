package com.sprintflow.subscription.service;

import com.sprintflow.common.enums.OrganizationRole;
import com.sprintflow.organization.context.OrganizationContextRequired;
import com.sprintflow.organization.entity.Organization;
import com.sprintflow.subscription.dto.SubscriptionPlanResponse;
import com.sprintflow.subscription.dto.SubscriptionResponse;
import com.sprintflow.subscription.entity.OrganizationSubscription;
import com.sprintflow.subscription.repository.OrganizationSubscriptionRepository;
import com.sprintflow.subscription.repository.SubscriptionPlanRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SubscriptionService {

    private final SubscriptionPlanRepository planRepository;
    private final OrganizationSubscriptionRepository subscriptionRepository;

    private String requireAdmin() {
        var context = OrganizationContextRequired.get();

        if (context.role() != OrganizationRole.ORG_ADMIN) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Only organization admins can manage subscriptions"
            );
        }

        return context.organizationId();
    }

    @Transactional(readOnly = true)
    public List<SubscriptionPlanResponse> getPlans() {
        return planRepository.findAllByIsActiveTrue()
            .stream()
            .map(SubscriptionPlanResponse::from)
            .toList();
    }

    @Transactional(readOnly = true)
    public SubscriptionResponse getCurrentSubscription() {

        String organizationId =
            OrganizationContextRequired.get().organizationId();

        OrganizationSubscription sub = subscriptionRepository
            .findFirstByOrganization_IdOrderByCreatedAtDesc(organizationId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "No subscription found"
            ));

        return SubscriptionResponse.from(sub);
    }

    @Transactional
    public SubscriptionResponse subscribe(
            String planCode,
            String billingCycle) {

        String organizationId = requireAdmin();

        String cycle = billingCycle.toUpperCase();

        if (!cycle.equals("MONTHLY") && !cycle.equals("YEARLY")) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Billing cycle must be MONTHLY or YEARLY"
            );
        }

        var plan = planRepository.findByCodeAndIsActiveTrue(
                planCode.toUpperCase())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Subscription plan not found"
            ));

        subscriptionRepository
            .findFirstByOrganization_IdAndStatusOrderByCreatedAtDesc(
                organizationId, "ACTIVE"
            )
            .ifPresent(existing -> {
                throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "An active subscription already exists"
                );
            });

        LocalDateTime now = LocalDateTime.now();

        Organization organization = new Organization();
        organization.setId(organizationId);

        OrganizationSubscription sub = new OrganizationSubscription();
        sub.setId(UUID.randomUUID().toString());
        sub.setOrganization(organization);
        sub.setPlan(plan);
        sub.setBillingCycle(cycle);
        sub.setStatus("ACTIVE");
        sub.setStartedAt(now);
        sub.setCurrentPeriodStart(now);
        sub.setCurrentPeriodEnd(
            cycle.equals("YEARLY") ? now.plusYears(1) : now.plusMonths(1)
        );

        return SubscriptionResponse.from(
            subscriptionRepository.save(sub)
        );
    }

    @Transactional
    public SubscriptionResponse cancelSubscription() {

        String organizationId = requireAdmin();

        OrganizationSubscription sub = subscriptionRepository
            .findFirstByOrganization_IdAndStatusOrderByCreatedAtDesc(
                organizationId, "ACTIVE"
            )
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Active subscription not found"
            ));

        sub.setStatus("CANCELLED");
        sub.setCancelledAt(LocalDateTime.now());

        return SubscriptionResponse.from(
            subscriptionRepository.save(sub)
        );
    }
}
