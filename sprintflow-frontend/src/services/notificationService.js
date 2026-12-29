import api from "./api";

export const notificationService = {
  getAll: async () => {
    const response = await api.get("/notifications");
    return response.data;
  },

  getUnreadCount: async () => {
    const response = await api.get("/notifications/unread-count");
    return response.data;
  },

  markAsRead: async (notificationId) => {
    await api.patch(`/notifications/${notificationId}/read`);
  },

  markAllAsRead: async () => {
    await api.patch("/notifications/read-all");
  },
};