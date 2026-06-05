import axios from 'axios';
import { API_URL } from '../utils/constants';

const AUTH_API_URL = `${API_URL}/auth`;

// Register user
const register = async (name, email, password) => {
  const response = await axios.post(`${AUTH_API_URL}/register`, {
    name,
    email,
    password,
  });

  if (response.data.success && response.data.token) {
    localStorage.setItem('user', JSON.stringify(response.data));
  }

  return response.data;
};

// Login user
const login = async (email, password) => {
  const response = await axios.post(`${AUTH_API_URL}/login`, {
    email,
    password,
  });

  if (response.data.success && response.data.token) {
    localStorage.setItem('user', JSON.stringify(response.data));
  }

  return response.data;
};

// Logout user
const logout = () => {
  localStorage.removeItem('user');
};

// Get current user details from storage
const getCurrentUser = () => {
  try {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  } catch (error) {
    console.error('Error parsing user from localStorage', error);
    return null;
  }
};

// Request forgot password reset link
const forgotPassword = async (email) => {
  const response = await axios.post(`${AUTH_API_URL}/forgot-password`, { email });
  return response.data;
};

// Reset password using token
const resetPassword = async (token, password) => {
  const response = await axios.post(`${AUTH_API_URL}/reset-password/${token}`, { password });
  return response.data;
};

const authService = {
  register,
  login,
  logout,
  getCurrentUser,
  forgotPassword,
  resetPassword,
};

export default authService;
