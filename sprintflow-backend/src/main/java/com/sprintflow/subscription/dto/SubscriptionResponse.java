package com.sprintflow.subscription.dto;

import com.sprintflow.subscription.entity.OrganizationSubscription;
import java.time.LocalDateTime;

public record SubscriptionResponse(
    String id,
    String planName,
    String planCode,
    String billingCycle,
    String status,
    LocalDateTime startedAt,
    LocalDateTime currentPeriodStart,
    LocalDateTime currentPeriodEnd,
    LocalDateTime cancelledAt
) {
    public static SubscriptionResponse from(OrganizationSubscription sub) {
        return new SubscriptionResponse(
            sub.getId(),
            sub.getPlan().getName(),
            sub.getPlan().getCode(),
            sub.getBillingCycle(),
            sub.getStatus(),
            sub.getStartedAt(),
            sub.getCurrentPeriodStart(),
            sub.getCurrentPeriodEnd(),
            sub.getCancelledAt()
        );
    }
}