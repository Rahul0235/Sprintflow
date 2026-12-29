
package com.sprintflow.collaboration.controller;

import com.sprintflow.collaboration.dto.ActivityLogResponse;
import com.sprintflow.collaboration.service.ActivityLogService;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/activity-logs")
@RequiredArgsConstructor
public class ActivityLogController {

    private final ActivityLogService activityLogService;

    // Get all activities for the selected organization
    @GetMapping
    public Page<ActivityLogResponse> getOrganizationActivity(
            @RequestParam(required = false) String entityType,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        return activityLogService.getOrganizationActivity(
            entityType,
            page,
            size
        );
    }

    // Existing API: Get activities for a particular entity
    @GetMapping("/{entityType}/{entityId}")
    public List<ActivityLogResponse> getActivity(
            @PathVariable String entityType,
            @PathVariable String entityId) {

        return activityLogService.getActivity(entityType, entityId);
    }
}
