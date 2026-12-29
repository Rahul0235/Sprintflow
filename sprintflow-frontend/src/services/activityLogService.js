import api from "./api";

export const activityLogService = {
  getAll: async (params = {}) => {
    const response = await api.get("/activity-logs", { params });
    return response.data;
  },

  getByEntity: async (entityType, entityId) => {
    const response = await api.get(
      `/activity-logs/${entityType}/${entityId}`
    );
    return response.data;
  },
};