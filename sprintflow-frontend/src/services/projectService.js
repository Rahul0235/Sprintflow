import api from "./api";

export const projectService = {
  getAll: async (workspaceId) => {
    const response = await api.get("/projects", {
      params: workspaceId ? { workspaceId } : {},
    });
    return response.data;
  },

  getById: async (projectId) => {
    const response = await api.get(`/projects/${projectId}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post("/projects", data);
    return response.data;
  },

  update: async (projectId, data) => {
    const response = await api.put(`/projects/${projectId}`, data);
    return response.data;
  },

  delete: async (projectId) => {
    await api.delete(`/projects/${projectId}`);
  },
};
