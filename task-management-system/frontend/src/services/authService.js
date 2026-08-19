import api from './api';

const register = async (userData) => {
  const response = await api.post('/auth/register', userData);
  // Do not automatically log in the user after registration
  return response.data;
};

const login = async (userData) => {
  sessionStorage.removeItem('user'); // Ensure clean state before new login
  localStorage.removeItem('user');
  const response = await api.post('/auth/login', userData);
  if (response.data.data) {
    sessionStorage.setItem('user', JSON.stringify(response.data.data));
  }
  return response.data;
};

const logout = () => {
  // Preserve theme
  const theme = localStorage.getItem('theme');
  
  // Clear everything to ensure no auth leaks
  sessionStorage.clear();
  localStorage.clear();
  
  // Restore theme
  if (theme) {
    localStorage.setItem('theme', theme);
  }
};

const getCurrentUser = () => {
  try {
    const userStr = sessionStorage.getItem('user');
    if (userStr) {
      return JSON.parse(userStr);
    }
  } catch (error) {
    sessionStorage.removeItem('user');
  }
  return null;
};

const uploadProfilePicture = async (formData) => {
  const response = await api.post('/auth/profile/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  if (response.data.data) {
    const user = JSON.parse(sessionStorage.getItem('user'));
    const updatedUser = { ...user, ...response.data.data };
    sessionStorage.setItem('user', JSON.stringify(updatedUser));
  }
  return response.data;
};

const forgotPassword = async (email) => {
  const response = await api.post('/auth/forgot-password', { email });
  return response.data;
};

const resetPassword = async (token, newPassword) => {
  const response = await api.post('/auth/reset-password', { token, newPassword });
  return response.data;
};

const updateIntegrations = async (data) => {
  const response = await api.put('/auth/integrations', data);
  if (response.data.data) {
    const user = JSON.parse(sessionStorage.getItem('user'));
    const updatedUser = { ...user, ...response.data.data };
    sessionStorage.setItem('user', JSON.stringify(updatedUser));
  }
  return response.data;
};

const authService = {
  register,
  login,
  logout,
  getCurrentUser,
  uploadProfilePicture,
  forgotPassword,
  resetPassword,
  updateIntegrations,
};

export default authService;
