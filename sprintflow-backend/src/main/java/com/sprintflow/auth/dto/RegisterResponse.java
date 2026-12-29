package com.sprintflow.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class RegisterResponse {

    private String message;
    private String userId;
    private String userName;
    private String email;
    private String organizationId;
    private String organizationName;
    private String organizationSlug;
    private String role;
}
