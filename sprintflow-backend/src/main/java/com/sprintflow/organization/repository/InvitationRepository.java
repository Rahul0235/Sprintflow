package com.sprintflow.organization.repository;

import com.sprintflow.common.enums.InvitationStatus;
import com.sprintflow.organization.entity.Invitation;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InvitationRepository
        extends JpaRepository<Invitation, String> {

    Optional<Invitation> findByTokenHash(String tokenHash);

    List<Invitation> findAllByOrganization_IdOrderByCreatedAtDesc(
            String organizationId
    );

    List<Invitation> findAllByOrganization_IdAndInvitationStatus(
            String organizationId,
            InvitationStatus invitationStatus
    );

    boolean existsByOrganization_IdAndEmailAndInvitationStatus(
            String organizationId,
            String email,
            InvitationStatus invitationStatus
    );
}
