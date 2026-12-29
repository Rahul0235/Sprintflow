import api from "./api";

export const sprintService = {
  getAll: async (projectId) =>
    (await api.get(`/projects/${projectId}/sprints`)).data,

  create: async (data) =>
    (await api.post("/sprints", data)).data,

  start: async (sprintId) =>
    (await api.patch(`/sprints/${sprintId}/start`)).data,

  complete: async (sprintId) =>
    (await api.patch(`/sprints/${sprintId}/complete`)).data,

  assignTask: async (sprintId, taskId) =>
    (await api.post(`/sprints/${sprintId}/tasks`, { taskId })).data,

  removeTask: async (sprintId, taskId) =>
    (await api.delete(`/sprints/${sprintId}/tasks/${taskId}`)).data,
};
