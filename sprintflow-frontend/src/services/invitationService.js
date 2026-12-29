import api from "./api";

export const invitationService = {
  getAll: async () =>
    (await api.get("/invitations")).data,

  create: async (data) =>
    (await api.post("/invitations", data)).data,

  revoke: async (invitationId) =>
    (await api.patch(`/invitations/${invitationId}/revoke`)).data,

  accept: async (token) =>
    (await api.post("/invitations/accept", { token })).data,
};
