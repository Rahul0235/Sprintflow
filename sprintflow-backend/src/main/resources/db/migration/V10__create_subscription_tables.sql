CREATE TABLE subscription_plans (
    id CHAR(36) NOT NULL,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(50) NOT NULL,
    description VARCHAR(500),
    price_monthly DECIMAL(12,2) NOT NULL DEFAULT 0,
    price_yearly DECIMAL(12,2) NOT NULL DEFAULT 0,
    max_members INT NOT NULL,
    max_projects INT NOT NULL,
    max_storage_mb BIGINT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_subscription_plans_code UNIQUE (code)
);

CREATE TABLE organization_subscriptions (
    id CHAR(36) NOT NULL,
    organization_id CHAR(36) NOT NULL,
    plan_id CHAR(36) NOT NULL,
    billing_cycle VARCHAR(20) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    started_at DATETIME NOT NULL,
    current_period_start DATETIME NOT NULL,
    current_period_end DATETIME NOT NULL,
    cancelled_at DATETIME NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_org_subscriptions_org
        FOREIGN KEY (organization_id) REFERENCES organizations(id),
    CONSTRAINT fk_org_subscriptions_plan
        FOREIGN KEY (plan_id) REFERENCES subscription_plans(id),
    INDEX idx_org_subscriptions_org (organization_id),
    INDEX idx_org_subscriptions_status (status)
);

CREATE TABLE subscription_payments (
    id CHAR(36) NOT NULL,
    subscription_id CHAR(36) NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    payment_provider VARCHAR(30),
    provider_payment_id VARCHAR(150),
    status VARCHAR(30) NOT NULL,
    paid_at DATETIME NULL,
    created_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_subscription_payments_subscription
        FOREIGN KEY (subscription_id)
        REFERENCES organization_subscriptions(id),
    INDEX idx_subscription_payments_subscription (subscription_id)
);