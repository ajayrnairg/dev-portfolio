import apiClient, { BASE_URL } from "./apiClient";

let inflightProfilePromise = null;
let cachedProfile = null;
let cachedAt = 0;
const CACHE_TTL_MS = 5000;

const profileService = {
  clearCache: () => {
    inflightProfilePromise = null;
    cachedProfile = null;
    cachedAt = 0;
  },

  getProfile: async (options = {}) => {
    const now = Date.now();
    if (!options.force && cachedProfile && now - cachedAt < CACHE_TTL_MS) {
      return cachedProfile;
    }
    if (!options.force && inflightProfilePromise) {
      return inflightProfilePromise;
    }

    inflightProfilePromise = apiClient
      .get("/api/v1/profile/getProfile", options)
      .then((res) => {
        cachedProfile = res.data;
        cachedAt = Date.now();
        return res.data;
      })
      .finally(() => {
        inflightProfilePromise = null;
      });

    return inflightProfilePromise;
  },

  downloadResume: async (event) => {
    if (event) event.preventDefault();
    const downloadEndpoint = `${BASE_URL}/api/v1/profile/resume/download`;

    try {
      const response = await fetch(downloadEndpoint, {
        method: "GET",
      });

      if (!response.ok) {
        throw new Error(`Resume download failed (${response.status})`);
      }

      const blob = await response.blob();
      const fileURL = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = fileURL;
      link.setAttribute("download", "Ajay_Nair_Resume.pdf");
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      URL.revokeObjectURL(fileURL);
      return true;
    } catch (error) {
      // Fallback if upstream redirects to a host blocking XHR/fetch CORS
      if (typeof window !== "undefined") {
        window.open(downloadEndpoint, "_blank", "noopener,noreferrer");
        return true;
      }
      throw error;
    }
  },
};

export default profileService;
