CREATE TABLE projects (
    id CHAR(36) NOT NULL,
    organization_id CHAR(36) NOT NULL,
    workspace_id CHAR(36) NOT NULL,
    name VARCHAR(150) NOT NULL,
    project_key VARCHAR(30) NOT NULL,
    description VARCHAR(1000),
    status VARCHAR(30) NOT NULL DEFAULT 'PLANNING',
    start_date DATE,
    due_date DATE,
    created_by CHAR(36) NOT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,

    PRIMARY KEY (id),

    CONSTRAINT fk_projects_organization
        FOREIGN KEY (organization_id)
        REFERENCES organizations(id),

    CONSTRAINT fk_projects_workspace
        FOREIGN KEY (workspace_id)
        REFERENCES workspaces(id),

    CONSTRAINT fk_projects_created_by
        FOREIGN KEY (created_by)
        REFERENCES users(id),

    CONSTRAINT uk_projects_org_key
        UNIQUE (organization_id, project_key),

    INDEX idx_projects_workspace (workspace_id),
    INDEX idx_projects_organization (organization_id)
);
