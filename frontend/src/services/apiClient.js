import axios from 'axios';

const baseURL = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/$/, '');

export const apiClient = axios.create({
  baseURL,
  timeout: 12000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error?.response?.data;
    const firstFieldError = Array.isArray(data?.errors) ? data.errors[0]?.message : '';
    const message =
      firstFieldError ||
      data?.message ||
      error?.message ||
      'Unable to reach server. Please try again.';
    return Promise.reject(new Error(message));
  }
);
