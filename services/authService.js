import { adminClient } from "./apiClient";

const authService = {
  login: async (email, password) => {
    const response = await adminClient.post("/auth/login", { email, password });
    return response.data;
  },

  logout: async () => {
    try {
      await adminClient.post("/auth/logout", {}, { skipGlobalLoading: true });
    } catch {
      // Ignore network errors on logout
    }
  },

  getSession: async () => {
    const response = await adminClient.get("/auth/session", {
      skipGlobalLoading: true,
    });
    return response.data;
  },
};

export default authService;
