import axios from 'axios';
import { API_URL } from '../utils/constants';

// Helper to generate Authorization header from localStorage token
const getAuthHeader = () => {
  try {
    const userJson = localStorage.getItem('user');
    if (userJson) {
      const user = JSON.parse(userJson);
      if (user && user.token) {
        return { Authorization: `Bearer ${user.token}` };
      }
    }
  } catch (error) {
    console.error('Error fetching auth token', error);
  }
  return {};
};

// Get all activities (paginated/filtered)
const getActivities = async (params = {}) => {
  const response = await axios.get(`${API_URL}/activities`, {
    headers: getAuthHeader(),
    params,
  });
  return response.data;
};

// Get a single activity by ID
const getActivityById = async (id) => {
  const response = await axios.get(`${API_URL}/activities/${id}`, {
    headers: getAuthHeader(),
  });
  return response.data;
};

// Create a new activity
const createActivity = async (activityData) => {
  const response = await axios.post(`${API_URL}/activities`, activityData, {
    headers: getAuthHeader(),
  });
  return response.data;
};

// Update an activity
const updateActivity = async (id, activityData) => {
  const response = await axios.put(`${API_URL}/activities/${id}`, activityData, {
    headers: getAuthHeader(),
  });
  return response.data;
};

// Delete an activity
const deleteActivity = async (id) => {
  const response = await axios.delete(`${API_URL}/activities/${id}`, {
    headers: getAuthHeader(),
  });
  return response.data;
};

const activityService = {
  getActivities,
  getActivityById,
  createActivity,
  updateActivity,
  deleteActivity,
};

export default activityService;
