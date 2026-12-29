import api from "./api";

export const organizationSettingsService = {
  getSettings: async () => {
    const response = await api.get("/organization/settings");
    return response.data;
  },

  updateSettings: async (data) => {
    const response = await api.put("/organization/settings", data);
    return response.data;
  },
};