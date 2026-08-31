import apiClient from './client';

export const loginUser = async (credentials) => {
  const response = await apiClient.post('/auth/login', credentials);
  return response.data;
};

export const signupUser = async (userData) => {
  const response = await apiClient.post('/auth/signup', userData);
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await apiClient.get('/auth/me');
  return response.data.user;
};

// Admin-only: fetch all users
export const getAllUsers = async () => {
  const response = await apiClient.get('/auth/users');
  return response.data;
};

// Admin-only: update a user's role
export const updateUserRole = async (userId, role, department) => {
  const response = await apiClient.patch(`/auth/users/${userId}/role`, { role, department });
  return response.data;
};
