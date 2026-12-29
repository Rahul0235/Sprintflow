package com.sprintflow.collaboration.service;

import com.sprintflow.collaboration.dto.NotificationResponse;
import com.sprintflow.collaboration.entity.Notification;
import com.sprintflow.collaboration.repository.NotificationRepository;
import com.sprintflow.organization.context.OrganizationContext;
import com.sprintflow.organization.context.OrganizationContextRequired;
import com.sprintflow.organization.entity.Organization;
import com.sprintflow.user.entity.User;
import com.sprintflow.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    @Transactional
    public void create(
            String recipientId,
            String type,
            String title,
            String message,
            String entityType,
            String entityId) {

        OrganizationContext context = OrganizationContextRequired.get();

        User recipient = userRepository.findById(recipientId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Notification recipient not found"
            ));

        User actor = userRepository.findById(context.userId())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "User not found"
            ));

        Notification notification = new Notification();

        notification.setId(UUID.randomUUID().toString());

        Organization organization = new Organization();
        organization.setId(context.organizationId());

        notification.setOrganization(organization);
        notification.setRecipient(recipient);
        notification.setActor(actor);
        notification.setType(type);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setEntityType(entityType);
        notification.setEntityId(entityId);
        notification.setRead(false);

        notificationRepository.save(notification);
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> getMyNotifications() {

        OrganizationContext context = OrganizationContextRequired.get();

        return notificationRepository
            .findAllByOrganization_IdAndRecipient_IdOrderByCreatedAtDesc(
                context.organizationId(),
                context.userId()
            )
            .stream()
            .map(NotificationResponse::from)
            .toList();
    }

    @Transactional(readOnly = true)
    public long getUnreadCount() {

        OrganizationContext context = OrganizationContextRequired.get();

        return notificationRepository
            .countByOrganization_IdAndRecipient_IdAndIsReadFalse(
                context.organizationId(),
                context.userId()
            );
    }

    @Transactional
    public void markAsRead(String notificationId) {

        OrganizationContext context = OrganizationContextRequired.get();

        Notification notification = notificationRepository
            .findByIdAndOrganization_IdAndRecipient_Id(
                notificationId,
                context.organizationId(),
                context.userId()
            )
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Notification not found"
            ));

        notification.setRead(true);
    }

    @Transactional
    public void markAllAsRead() {

        OrganizationContext context = OrganizationContextRequired.get();

        List<Notification> notifications =
            notificationRepository
                .findAllByOrganization_IdAndRecipient_IdOrderByCreatedAtDesc(
                    context.organizationId(),
                    context.userId()
                );

        notifications.forEach(notification -> notification.setRead(true));
    }
}
