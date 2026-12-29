package com.sprintflow.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class CurrentUserResponse {

    private String id;
    private String name;
    private String email;
    private String platformRole;
}
