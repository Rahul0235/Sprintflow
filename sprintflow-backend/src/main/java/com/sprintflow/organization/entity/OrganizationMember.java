package com.sprintflow.organization.entity;

import com.sprintflow.common.enums.OrganizationRole;
import com.sprintflow.user.entity.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(
    name = "organization_members",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_org_member",
            columnNames = {"organization_id", "user_id"}
        )
    },
    indexes = {
        @Index(
            name = "idx_org_members_user",
            columnList = "user_id"
        )
    }
)
@Getter
@Setter
@NoArgsConstructor
public class OrganizationMember {

    @Id
    @Column(length = 36, nullable = false, updatable = false)
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private OrganizationRole role;

    @Column(name = "membership_status", nullable = false, length = 30)
    private String membershipStatus = "ACTIVE";

    @Column(name = "joined_at", nullable = false, updatable = false)
    private LocalDateTime joinedAt;

    @PrePersist
    protected void onCreate() {
        if (id == null) {
            id = UUID.randomUUID().toString();
        }

        joinedAt = LocalDateTime.now();
    }
}
