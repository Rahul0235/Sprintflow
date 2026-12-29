package com.sprintflow.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;

@Getter
@AllArgsConstructor
public class LoginResponse {

    private String message;

    private String accessToken;

    private String tokenType;

    private long expiresIn;

    private String userId;

    private String userName;

    private String email;

    private List<OrganizationInfo> organizations;

    @Getter
    @AllArgsConstructor
    public static class OrganizationInfo {

        private String organizationId;

        private String organizationName;

        private String organizationSlug;

        private String role;
    }
}
