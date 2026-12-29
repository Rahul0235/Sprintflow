package com.sprintflow.subscription.repository;

import com.sprintflow.subscription.entity.SubscriptionPlan;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SubscriptionPlanRepository
        extends JpaRepository<SubscriptionPlan, String> {

    List<SubscriptionPlan> findAllByIsActiveTrue();

    Optional<SubscriptionPlan> findByCodeAndIsActiveTrue(String code);
}