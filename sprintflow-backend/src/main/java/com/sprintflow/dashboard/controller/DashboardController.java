package com.sprintflow.dashboard.controller;

import com.sprintflow.dashboard.dto.DashboardResponse;
import com.sprintflow.dashboard.dto.ProjectAnalyticsResponse;
import com.sprintflow.dashboard.dto.SprintAnalyticsResponse;
import com.sprintflow.dashboard.dto.TeamWorkloadResponse;
import com.sprintflow.dashboard.service.DashboardService;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/overview")
    public DashboardResponse getOverview() {
        return dashboardService.getDashboard();
    }

    @GetMapping("/projects")
    public List<ProjectAnalyticsResponse> getProjectAnalytics() {
        return dashboardService.getProjectAnalytics();
    }

    @GetMapping("/sprints")
    public List<SprintAnalyticsResponse> getSprintAnalytics() {
        return dashboardService.getSprintAnalytics();
    }

    @GetMapping("/team-workload")
    public List<TeamWorkloadResponse> getTeamWorkload() {
        return dashboardService.getTeamWorkload();
    }
}
