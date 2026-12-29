import api from "./api";

export const kanbanService = {
  getBoard: async (projectId) =>
    (await api.get(`/projects/${projectId}/board`)).data,

  moveTask: async (taskId, status, position) =>
    (
      await api.patch(`/tasks/${taskId}/move`, {
        status,
        position,
      })
    ).data,
};
