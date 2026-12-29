package com.sprintflow.collaboration.repository;

import com.sprintflow.collaboration.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface NotificationRepository
        extends JpaRepository<Notification, String> {

    List<Notification>
    findAllByOrganization_IdAndRecipient_IdOrderByCreatedAtDesc(
        String organizationId,
        String recipientId
    );

    Optional<Notification> findByIdAndOrganization_IdAndRecipient_Id(
        String id,
        String organizationId,
        String recipientId
    );

    long countByOrganization_IdAndRecipient_IdAndIsReadFalse(
        String organizationId,
        String recipientId
    );
}
