
import api, { setAccessToken } from "./api";

export const authService = {
  async register(data) {
    const response = await api.post("/auth/register", data);
    return response.data;
  },

  async login(data) {
    const response = await api.post("/auth/login", data);

    setAccessToken(response.data.accessToken);

    return response.data;
  },

  async refresh() {
    const response = await api.post("/auth/refresh");

    setAccessToken(response.data.accessToken);

    return response.data;
  },

  async getCurrentUser() {
    const response = await api.get("/auth/me");
    return response.data;
  },

  async getOrganizations() {
    const response = await api.get("/auth/organizations");
    return response.data;
  },

  async selectOrganization(organizationId) {
    const response = await api.post(
      `/auth/organizations/${organizationId}/select`
    );

    return response.data;
  },

  async logout() {
    try {
      await api.post("/auth/logout");
    } finally {
      setAccessToken(null);
    }
  },
};
