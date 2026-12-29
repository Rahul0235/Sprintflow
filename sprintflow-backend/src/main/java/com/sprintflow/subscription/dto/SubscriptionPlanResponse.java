package com.sprintflow.subscription.dto;

import com.sprintflow.subscription.entity.SubscriptionPlan;
import java.math.BigDecimal;

public record SubscriptionPlanResponse(
    String id,
    String name,
    String code,
    String description,
    BigDecimal priceMonthly,
    BigDecimal priceYearly,
    Integer maxMembers,
    Integer maxProjects,
    Long maxStorageMb
) {
    public static SubscriptionPlanResponse from(SubscriptionPlan plan) {
        return new SubscriptionPlanResponse(
            plan.getId(),
            plan.getName(),
            plan.getCode(),
            plan.getDescription(),
            plan.getPriceMonthly(),
            plan.getPriceYearly(),
            plan.getMaxMembers(),
            plan.getMaxProjects(),
            plan.getMaxStorageMb()
        );
    }
}