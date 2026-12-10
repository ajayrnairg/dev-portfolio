import axios from 'axios';
import loadingService from './loadingService';

export const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'https://portfolio-backend-fsqx.onrender.com';

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 45000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    if (!config.skipGlobalLoading) {
      loadingService.increment();
    }
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('jwt_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    if (!error.config?.skipGlobalLoading) {
      loadingService.decrement();
    }
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response) => {
    if (!response.config?.skipGlobalLoading) {
      loadingService.decrement();
    }
    return response;
  },
  (error) => {
    if (!error.config?.skipGlobalLoading) {
      loadingService.decrement();
    }
    if (error.response) {
      const { status } = error.response;

      if (status === 401 || status === 403) {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('jwt_token');
          if (window.location.pathname !== '/login') {
            window.location.href = '/login';
          }
        }
      }

      if (status === 503) {
        console.error('Backend service is sleeping. Please try again in a moment.');
      }

      console.error(`API Error [${status}]:`, error.response.data);
    } else if (error.request) {
      console.error('No response received:', error.request);
    } else {
      console.error('Request setup error:', error.message);
    }

    return Promise.reject(error);
  }
);

export default apiClient;
