CREATE TABLE task_comments (
    id CHAR(36) NOT NULL,
    organization_id CHAR(36) NOT NULL,
    task_id CHAR(36) NOT NULL,
    author_id CHAR(36) NOT NULL,
    content TEXT NOT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_task_comments_org
        FOREIGN KEY (organization_id) REFERENCES organizations(id),
    CONSTRAINT fk_task_comments_task
        FOREIGN KEY (task_id) REFERENCES tasks(id),
    CONSTRAINT fk_task_comments_author
        FOREIGN KEY (author_id) REFERENCES users(id),
    INDEX idx_task_comments_task (task_id),
    INDEX idx_task_comments_org (organization_id)
);

CREATE TABLE activity_logs (
    id CHAR(36) NOT NULL,
    organization_id CHAR(36) NOT NULL,
    actor_id CHAR(36) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id CHAR(36) NOT NULL,
    action VARCHAR(100) NOT NULL,
    details VARCHAR(1000),
    created_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_activity_logs_org
        FOREIGN KEY (organization_id) REFERENCES organizations(id),
    CONSTRAINT fk_activity_logs_actor
        FOREIGN KEY (actor_id) REFERENCES users(id),
    INDEX idx_activity_logs_entity (entity_type, entity_id),
    INDEX idx_activity_logs_org_date (organization_id, created_at)
);

CREATE TABLE notifications (
    id CHAR(36) NOT NULL,
    organization_id CHAR(36) NOT NULL,
    recipient_id CHAR(36) NOT NULL,
    actor_id CHAR(36),
    type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    message VARCHAR(1000) NOT NULL,
    entity_type VARCHAR(50),
    entity_id CHAR(36),
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_notifications_org
        FOREIGN KEY (organization_id) REFERENCES organizations(id),
    CONSTRAINT fk_notifications_recipient
        FOREIGN KEY (recipient_id) REFERENCES users(id),
    CONSTRAINT fk_notifications_actor
        FOREIGN KEY (actor_id) REFERENCES users(id),
    INDEX idx_notifications_recipient (recipient_id, is_read, created_at),
    INDEX idx_notifications_org (organization_id)
);