import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080/api/v1",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

let accessToken = null;
let organizationId = null;

export const setAccessToken = (token) => {
  accessToken = token;
};

export const getAccessToken = () => accessToken;

export const setOrganizationId = (id) => {
  organizationId = id;
};

export const getOrganizationId = () => organizationId;

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  if (organizationId) {
    config.headers["X-Organization-Id"] = organizationId;
  }

  return config;
});

export default api;
