package com.sprintflow.admin.controller;

import com.sprintflow.admin.service.AuditLogService;
import com.sprintflow.collaboration.dto.ActivityLogResponse;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/audit-logs")
@RequiredArgsConstructor
public class AuditLogController {

    private final AuditLogService auditLogService;

    @GetMapping
    public Page<ActivityLogResponse> getAuditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String entityType) {

        return auditLogService.getAuditLogs(
                page,
                size,
                entityType
        );
    }
}
