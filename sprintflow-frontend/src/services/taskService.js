import api from "./api";

export const taskService = {
  getAll: async (filters = {}) => {
    const response = await api.get("/tasks", { params: filters });
    return response.data;
  },

  getById: async (taskId) =>
    (await api.get(`/tasks/${taskId}`)).data,

  create: async (data) =>
    (await api.post("/tasks", data)).data,

  update: async (taskId, data) =>
    (await api.put(`/tasks/${taskId}`, data)).data,

  delete: async (taskId) => {
    await api.delete(`/tasks/${taskId}`);
  },
};
