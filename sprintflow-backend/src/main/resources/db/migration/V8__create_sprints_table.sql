CREATE TABLE sprints (
    id CHAR(36) NOT NULL,
    organization_id CHAR(36) NOT NULL,
    project_id CHAR(36) NOT NULL,
    name VARCHAR(150) NOT NULL,
    goal VARCHAR(1000),
    status VARCHAR(30) NOT NULL DEFAULT 'PLANNED',
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    created_by CHAR(36) NOT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,

    PRIMARY KEY (id),

    CONSTRAINT fk_sprints_organization
        FOREIGN KEY (organization_id) REFERENCES organizations(id),

    CONSTRAINT fk_sprints_project
        FOREIGN KEY (project_id) REFERENCES projects(id),

    CONSTRAINT fk_sprints_created_by
        FOREIGN KEY (created_by) REFERENCES users(id),

    INDEX idx_sprints_project (project_id),
    INDEX idx_sprints_organization (organization_id)
);

ALTER TABLE tasks
ADD COLUMN sprint_id CHAR(36) NULL;

ALTER TABLE tasks
ADD CONSTRAINT fk_tasks_sprint
FOREIGN KEY (sprint_id) REFERENCES sprints(id);

CREATE INDEX idx_tasks_sprint ON tasks(sprint_id);
