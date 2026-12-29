package com.sprintflow.organization.dto;

import java.time.LocalDateTime;

public record CreateInvitationResponse(
    InvitationResponse invitation,
    String token
) {}
