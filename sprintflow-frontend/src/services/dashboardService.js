import api from "./api";

export const dashboardService = {
  getOverview: () => api.get("/dashboard/overview").then(r => r.data),
  getProjects: () => api.get("/dashboard/projects").then(r => r.data),
  getSprints: () => api.get("/dashboard/sprints").then(r => r.data),
  getTeamWorkload: () => api.get("/dashboard/team-workload").then(r => r.data),
};
