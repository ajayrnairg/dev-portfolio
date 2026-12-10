import apiClient from './apiClient';

const aboutService = {
  /**
   * Get complete About section data
   * Includes left panel and all tabs: skills, experience, awards, certifications
   * @returns {Promise} - Returns leftSection and tabs data
   */
  getAbout: async (options = {}) => {
    try {
      const response = await apiClient.get('/api/v1/about', options);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch about data:', error);
      throw error;
    }
  },
};

export default aboutService;
