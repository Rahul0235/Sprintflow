CREATE TABLE project_members (
    id CHAR(36) NOT NULL,
    project_id CHAR(36) NOT NULL,
    user_id CHAR(36) NOT NULL,
    project_role VARCHAR(30) NOT NULL,
    assigned_by CHAR(36) NOT NULL,
    created_at DATETIME NOT NULL,

    PRIMARY KEY (id),

    CONSTRAINT uk_project_member
        UNIQUE (project_id, user_id),

    CONSTRAINT fk_project_members_project
        FOREIGN KEY (project_id) REFERENCES projects(id),

    CONSTRAINT fk_project_members_user
        FOREIGN KEY (user_id) REFERENCES users(id),

    CONSTRAINT fk_project_members_assigned_by
        FOREIGN KEY (assigned_by) REFERENCES users(id),

    INDEX idx_project_members_user (user_id)
);
