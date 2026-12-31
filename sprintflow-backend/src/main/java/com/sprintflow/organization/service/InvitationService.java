package com.sprintflow.organization.service;

import com.sprintflow.common.enums.InvitationStatus;
import com.sprintflow.common.enums.OrganizationRole;
import com.sprintflow.organization.context.OrganizationContext;
import com.sprintflow.organization.context.OrganizationContextRequired;
import com.sprintflow.organization.dto.CreateInvitationResponse;
import com.sprintflow.organization.dto.InvitationResponse;
import com.sprintflow.organization.entity.Invitation;
import com.sprintflow.organization.entity.Organization;
import com.sprintflow.organization.entity.OrganizationMember;
import com.sprintflow.organization.repository.InvitationRepository;
import com.sprintflow.organization.repository.OrganizationMemberRepository;
import com.sprintflow.user.entity.User;
import com.sprintflow.user.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;

@Service
@RequiredArgsConstructor
public class InvitationService {

        private final InvitationRepository invitationRepository;
        private final OrganizationMemberRepository organizationMemberRepository;
        private final UserRepository userRepository;

        private static final SecureRandom SECURE_RANDOM = new SecureRandom();

        private void requireOrgAdmin() {

                OrganizationContext context = OrganizationContextRequired.get();

                // Platform Super Admin can manage invitations
                if (context.superAdmin()) {
                        return;
                }

                // Normal users must be organization admins
                if (context.role() != OrganizationRole.ORG_ADMIN) {
                        throw new AccessDeniedException(
                                        "Only organization admins can manage invitations");
                }
        }

        @Transactional
        public CreateInvitationResponse createInvitation(
                        String email,
                        OrganizationRole role) {
                requireOrgAdmin();

                OrganizationContext context = OrganizationContextRequired.get();

                String normalizedEmail = email.trim().toLowerCase();

                if (role == OrganizationRole.ORG_ADMIN) {
                        throw new IllegalArgumentException(
                                        "You cannot assign ORG_ADMIN through an invitation");
                }

                User invitedUser = userRepository.findByEmail(normalizedEmail)
                                .orElseThrow(() -> new IllegalArgumentException(
                                                "User must register for SprintFlow before receiving this invitation"));

                if (organizationMemberRepository.existsByOrganization_IdAndUser_Id(
                                context.organizationId(), invitedUser.getId())) {
                        throw new IllegalArgumentException(
                                        "User is already a member of this organization");
                }

                if (invitationRepository
                                .existsByOrganization_IdAndEmailAndInvitationStatus(
                                                context.organizationId(),
                                                normalizedEmail,
                                                InvitationStatus.PENDING)) {
                        throw new IllegalArgumentException(
                                        "A pending invitation already exists for this email");
                }

                User invitedBy = userRepository.findById(context.userId())
                                .orElseThrow(() -> new IllegalArgumentException("Inviting user not found"));

                String rawToken = generateToken();

                Organization organization = new Organization();
                organization.setId(context.organizationId());

                Invitation invitation = new Invitation();
                invitation.setOrganization(organization);
                invitation.setInvitedBy(invitedBy);
                invitation.setEmail(normalizedEmail);
                invitation.setRole(role);
                invitation.setTokenHash(hashToken(rawToken));
                invitation.setInvitationStatus(InvitationStatus.PENDING);
                invitation.setExpiresAt(LocalDateTime.now().plusDays(7));

                Invitation saved = invitationRepository.save(invitation);

                return new CreateInvitationResponse(
                                InvitationResponse.from(saved),
                                rawToken);
        }

        @Transactional(readOnly = true)
        public List<InvitationResponse> getInvitations() {
                requireOrgAdmin();

                OrganizationContext context = OrganizationContextRequired.get();

                return invitationRepository
                                .findAllByOrganization_IdOrderByCreatedAtDesc(
                                                context.organizationId())
                                .stream()
                                .map(InvitationResponse::from)
                                .toList();
        }

        @Transactional
        public InvitationResponse revokeInvitation(String invitationId) {
                requireOrgAdmin();

                OrganizationContext context = OrganizationContextRequired.get();

                Invitation invitation = invitationRepository
                                .findById(invitationId)
                                .filter(item -> item.getOrganization().getId()
                                                .equals(context.organizationId()))
                                .orElseThrow(() -> new IllegalArgumentException("Invitation not found"));

                if (invitation.getInvitationStatus() != InvitationStatus.PENDING) {
                        throw new IllegalArgumentException(
                                        "Only pending invitations can be revoked");
                }

                invitation.setInvitationStatus(InvitationStatus.REVOKED);

                return InvitationResponse.from(
                                invitationRepository.save(invitation));
        }

        @Transactional
        public InvitationResponse acceptInvitation(String rawToken, String userEmail) {

                String normalizedEmail = userEmail.trim().toLowerCase();

                Invitation invitation = invitationRepository
                                .findByTokenHash(hashToken(rawToken))
                                .orElseThrow(() -> new IllegalArgumentException("Invalid invitation token"));

                if (invitation.getInvitationStatus() != InvitationStatus.PENDING) {
                        throw new IllegalArgumentException(
                                        "Invitation is no longer pending");
                }

                if (invitation.getExpiresAt().isBefore(LocalDateTime.now())) {
                        throw new IllegalArgumentException("Invitation has expired");
                }

                if (!invitation.getEmail().equalsIgnoreCase(normalizedEmail)) {
                        throw new AccessDeniedException(
                                        "This invitation belongs to another email address");
                }

                User user = userRepository.findByEmail(normalizedEmail)
                                .orElseThrow(() -> new IllegalArgumentException("User account not found"));

                String organizationId = invitation.getOrganization().getId();

                if (organizationMemberRepository.existsByOrganization_IdAndUser_Id(
                                organizationId, user.getId())) {
                        throw new IllegalArgumentException(
                                        "You are already a member of this organization");
                }

                OrganizationMember membership = new OrganizationMember();

                Organization organization = new Organization();
                organization.setId(organizationId);

                membership.setOrganization(organization);
                membership.setUser(user);
                membership.setRole(invitation.getRole());
                membership.setMembershipStatus("ACTIVE");

                organizationMemberRepository.save(membership);

                invitation.setInvitationStatus(InvitationStatus.ACCEPTED);

                return InvitationResponse.from(
                                invitationRepository.save(invitation));
        }

        private String generateToken() {
                byte[] bytes = new byte[32];
                SECURE_RANDOM.nextBytes(bytes);

                return Base64.getUrlEncoder()
                                .withoutPadding()
                                .encodeToString(bytes);
        }

        private String hashToken(String token) {
                try {
                        MessageDigest digest = MessageDigest.getInstance("SHA-256");
                        byte[] hash = digest.digest(
                                        token.getBytes(StandardCharsets.UTF_8));

                        return Base64.getEncoder().encodeToString(hash);

                } catch (Exception exception) {
                        throw new IllegalStateException(
                                        "Unable to hash invitation token", exception);
                }
        }
}
