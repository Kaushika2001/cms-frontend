import axios, { AxiosError, AxiosInstance, AxiosResponse } from 'axios';
import { ApiError } from '@/types';

/**
 * Get the API base URL from environment variables
 * In development, uses Vite proxy to avoid CORS issues
 */
const getApiBaseUrl = (): string => {
  // In development, use the proxy (relative URL)
  // In production, use the environment variable
  const isDevelopment = import.meta.env.DEV;
  
  if (isDevelopment) {
    return '/api/v1'; // This will use Vite's proxy
  }
  
  return import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';
};

/**
 * Create axios instance with default configuration
 */
const apiClient: AxiosInstance = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Request interceptor for adding auth tokens or other headers
 */
apiClient.interceptors.request.use(
  (config) => {
    // Add authorization token if available
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Response interceptor for handling errors globally
 */
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error: AxiosError<ApiError>) => {
    if (error.response) {
      // Server responded with error
      const apiError: ApiError = error.response.data;
      console.error('API Error:', apiError);

      // Handle specific status codes
      switch (error.response.status) {
        case 401:
          // Unauthorized - redirect to login
          console.error('Unauthorized - Please login again');
          // You can dispatch a logout action here
          break;
        case 403:
          // Forbidden
          console.error('Access denied');
          break;
        case 404:
          // Not found
          console.error('Resource not found');
          break;
        case 409:
          // Conflict
          console.error('Resource conflict');
          break;
        case 500:
          // Server error
          console.error('Server error - Please try again later');
          break;
      }
    } else if (error.request) {
      // Request made but no response
      console.error('Network error - Please check your connection');
    } else {
      // Something else happened
      console.error('Error:', error.message);
    }

    return Promise.reject(error);
  }
);

export default apiClient;
export { getApiBaseUrl };
