package com.sprintflow.subscription.controller;

import com.sprintflow.subscription.dto.SubscriptionPlanResponse;
import com.sprintflow.subscription.dto.SubscriptionResponse;
import com.sprintflow.subscription.service.SubscriptionService;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/subscriptions")
@RequiredArgsConstructor
public class SubscriptionController {

    private final SubscriptionService subscriptionService;

    @GetMapping("/plans")
    public List<SubscriptionPlanResponse> getPlans() {
        return subscriptionService.getPlans();
    }

    @GetMapping("/current")
    public SubscriptionResponse getCurrentSubscription() {
        return subscriptionService.getCurrentSubscription();
    }

    @PostMapping("/subscribe")
    public SubscriptionResponse subscribe(
            @RequestParam String planCode,
            @RequestParam String billingCycle) {

        return subscriptionService.subscribe(planCode, billingCycle);
    }

    @PostMapping("/cancel")
    public SubscriptionResponse cancel() {
        return subscriptionService.cancelSubscription();
    }
}
