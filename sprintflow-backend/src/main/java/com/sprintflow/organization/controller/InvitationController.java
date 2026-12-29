package com.sprintflow.organization.controller;

import com.sprintflow.organization.dto.AcceptInvitationRequest;
import com.sprintflow.organization.dto.CreateInvitationRequest;
import com.sprintflow.organization.dto.CreateInvitationResponse;
import com.sprintflow.organization.dto.InvitationResponse;
import com.sprintflow.organization.service.InvitationService;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/invitations")
@RequiredArgsConstructor
public class InvitationController {

    private final InvitationService invitationService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CreateInvitationResponse createInvitation(
            @Valid @RequestBody CreateInvitationRequest request
    ) {
        return invitationService.createInvitation(
                request.email(),
                request.role()
        );
    }

    @GetMapping
    public List<InvitationResponse> getInvitations() {
        return invitationService.getInvitations();
    }

    @PatchMapping("/{invitationId}/revoke")
    public InvitationResponse revokeInvitation(
            @PathVariable String invitationId
    ) {
        return invitationService.revokeInvitation(invitationId);
    }

    @PostMapping("/accept")
    public InvitationResponse acceptInvitation(
            @Valid @RequestBody AcceptInvitationRequest request,
            Authentication authentication
    ) {
        return invitationService.acceptInvitation(
                request.token(),
                authentication.getName()
        );
    }
}
