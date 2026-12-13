import { adminClient } from "./apiClient";
import profileService from "./profileService";

const adminService = {
  // PROFILE MANAGEMENT
  updateProfile: async (profileData) => {
    const response = await adminClient.put("/admin/profile", profileData);
    profileService.clearCache();
    return response.data;
  },

  getResumeStats: async () => {
    const response = await adminClient.get("/admin/resume/stats", {
      skipGlobalLoading: true,
    });
    return response.data;
  },

  // ABOUT SECTION MANAGEMENT
  updateAboutSection: async (sectionData) => {
    const response = await adminClient.put("/admin/about/section", sectionData);
    return response.data;
  },

  // WORK SECTION MANAGEMENT
  updateWorkSection: async (sectionData) => {
    const response = await adminClient.put("/admin/work/section", sectionData);
    return response.data;
  },

  // EXPERIENCE MANAGEMENT
  addExperience: async (experienceData) => {
    const response = await adminClient.post("/admin/experience", experienceData);
    return response.data;
  },

  updateExperience: async (id, experienceData) => {
    const response = await adminClient.put(`/admin/experience/${id}`, experienceData);
    return response.data;
  },

  deleteExperience: async (id) => {
    const response = await adminClient.delete(`/admin/experience/${id}`);
    return response.status === 204;
  },

  // PROJECT MANAGEMENT
  addProject: async (projectData) => {
    const response = await adminClient.post("/admin/projects", projectData);
    return response.data;
  },

  createProject: async (projectData) => {
    return adminService.addProject(projectData);
  },

  updateProject: async (projectId, projectData) => {
    const response = await adminClient.put(`/admin/projects/${projectId}`, projectData);
    return response.data;
  },

  deleteProject: async (id) => {
    const response = await adminClient.delete(`/admin/projects/${id}`);
    return response.status === 204;
  },

  // AWARD MANAGEMENT
  addAward: async (awardData) => {
    const response = await adminClient.post("/admin/awards", awardData);
    return response.data;
  },

  updateAward: async (id, awardData) => {
    const response = await adminClient.put(`/admin/awards/${id}`, awardData);
    return response.data;
  },

  deleteAward: async (id) => {
    const response = await adminClient.delete(`/admin/awards/${id}`);
    return response.status === 204;
  },

  // CERTIFICATION MANAGEMENT
  addCertification: async (certData) => {
    const response = await adminClient.post("/admin/certifications", certData);
    return response.data;
  },

  updateCertification: async (id, certData) => {
    const response = await adminClient.put(`/admin/certifications/${id}`, certData);
    return response.data;
  },

  deleteCertification: async (id) => {
    const response = await adminClient.delete(`/admin/certifications/${id}`);
    return response.status === 204;
  },

  // SKILLS MANAGEMENT
  addSkillCategory: async (categoryData) => {
    const response = await adminClient.post("/admin/skill-categories", categoryData);
    return response.data;
  },

  updateSkillCategory: async (id, categoryData) => {
    const response = await adminClient.put(`/admin/skill-categories/${id}`, categoryData);
    return response.data;
  },

  deleteSkillCategory: async (id) => {
    const response = await adminClient.delete(`/admin/skill-categories/${id}`);
    return response.status === 204;
  },

  addSkill: async (categoryId, skillData) => {
    const response = await adminClient.post(
      `/admin/skill-categories/${categoryId}/skills`,
      skillData
    );
    return response.data;
  },

  updateSkill: async (id, skillData) => {
    const response = await adminClient.put(`/admin/skills/${id}`, skillData);
    return response.data;
  },

  deleteSkill: async (id) => {
    const response = await adminClient.delete(`/admin/skills/${id}`);
    return response.status === 204;
  },

  // CONTACT MANAGEMENT
  updateContact: async (contactData) => {
    const response = await adminClient.patch("/admin/profile/contact-info", contactData);
    profileService.clearCache();
    return response.data;
  },

  getContactSubmissions: async () => {
    const response = await adminClient.get("/admin/contact-submissions");
    return response.data;
  },

  bulkDeleteContactSubmissions: async (ids) => {
    const response = await adminClient.post("/admin/contact-submissions/bulk-delete", ids);
    return response.status === 204;
  },
};

export default adminService;
