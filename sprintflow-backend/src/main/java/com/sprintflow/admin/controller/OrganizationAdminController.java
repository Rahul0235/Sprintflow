package com.sprintflow.admin.controller;

import com.sprintflow.admin.dto.MemberAdminResponse;
import com.sprintflow.admin.dto.UpdateMemberRoleRequest;
import com.sprintflow.admin.service.OrganizationAdminService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/organization/members")
@RequiredArgsConstructor
public class OrganizationAdminController {

    private final OrganizationAdminService adminService;

    @GetMapping
    public List<MemberAdminResponse> getMembers() {
        return adminService.getMembers();
    }

    @PatchMapping("/{userId}/role")
    public MemberAdminResponse updateRole(
            @PathVariable String userId,
            @Valid @RequestBody UpdateMemberRoleRequest request) {

        return adminService.updateRole(userId, request);
    }

    @PatchMapping("/{userId}/deactivate")
    public MemberAdminResponse deactivateMember(
            @PathVariable String userId) {

        return adminService.deactivateMember(userId);
    }

    @PatchMapping("/{userId}/activate")
    public MemberAdminResponse activateMember(
            @PathVariable String userId) {

        return adminService.activateMember(userId);
    }

    @DeleteMapping("/{userId}")
    public void removeMember(@PathVariable String userId) {
        adminService.removeMember(userId);
    }
}