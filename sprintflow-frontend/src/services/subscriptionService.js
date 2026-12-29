import api from "./api";

export const subscriptionService = {
  getPlans: async () => {
    const response = await api.get("/subscriptions/plans");
    return response.data;
  },

  getCurrent: async () => {
    const response = await api.get("/subscriptions/current");
    return response.data;
  },

  subscribe: async (planCode, billingCycle) => {
    const response = await api.post("/subscriptions/subscribe", null, {
      params: {
        planCode,
        billingCycle,
      },
    });

    return response.data;
  },

  cancel: async () => {
    const response = await api.post("/subscriptions/cancel");
    return response.data;
  },
};
