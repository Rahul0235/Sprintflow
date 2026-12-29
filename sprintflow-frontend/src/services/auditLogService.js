import api from "./api";

export const auditLogService = {
  getAll: async (params = {}) => {
    const response = await api.get("/admin/audit-logs", {
      params,
    });

    return response.data;
  },
};