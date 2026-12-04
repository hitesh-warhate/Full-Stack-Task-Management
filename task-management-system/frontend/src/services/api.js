import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor to add the auth token header to requests
api.interceptors.request.use(
  (config) => {
    try {
      const userStr = sessionStorage.getItem('user');
      if (userStr) {
        const user = JSON.parse(userStr);
        if (user?.accessToken) {
          config.headers.Authorization = `Bearer ${user.accessToken}`;
        }
      }
    } catch (error) {
      // ignore
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle 401s
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    // Do not intercept 401s for the login endpoint
    if (
      error.response &&
      error.response.status === 401 &&
      !originalRequest.url.includes('/auth/login') &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;
      try {
        const refreshResponse = await api.post('/auth/refresh-token');
        if (refreshResponse.data && refreshResponse.data.data) {
          const newAccessToken = refreshResponse.data.data.accessToken;
          const userStr = sessionStorage.getItem('user');
          if (userStr) {
            const user = JSON.parse(userStr);
            user.accessToken = newAccessToken;
            sessionStorage.setItem('user', JSON.stringify(user));
          }
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        sessionStorage.removeItem('user');
        window.location.href = '/login';
      }
    } else if (
      error.response &&
      error.response.status === 401 &&
      !originalRequest.url.includes('/auth/login')
    ) {
        sessionStorage.removeItem('user');
        window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Backend origin (VITE_API_URL without the trailing /api), for uploads and feed links
export const API_ORIGIN = (import.meta.env.VITE_API_URL || "").replace(/\/api\/?$/, '');

export default api;
