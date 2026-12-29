package com.sprintflow.organization.repository;

import com.sprintflow.common.enums.OrganizationRole;
import com.sprintflow.organization.entity.OrganizationMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrganizationMemberRepository
                extends JpaRepository<OrganizationMember, String> {

        Optional<OrganizationMember> findByOrganization_IdAndUser_Id(
                        String organizationId,
                        String userId);

        boolean existsByOrganization_IdAndUser_Id(
                        String organizationId,
                        String userId);

        @Query("""
                            SELECT om
                            FROM OrganizationMember om
                            JOIN FETCH om.organization
                            WHERE om.user.id = :userId
                        """)
        List<OrganizationMember> findAllByUser_IdWithOrganization(
                        @Param("userId") String userId);

        List<OrganizationMember> findAllByOrganization_Id(
                        String organizationId);

        long countByOrganization_IdAndRoleAndMembershipStatus(
                        String organizationId,
                        OrganizationRole role,
                        String membershipStatus);
}
