import React, { createContext, useState, useContext, useCallback } from 'react';
import activityService from '../services/activityService';

const ActivityContext = createContext(null);

export const ActivityProvider = ({ children }) => {
  const [activities, setActivities] = useState([]);
  const [totalActivities, setTotalActivities] = useState(0);
  const [pages, setPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch activities with query parameters (search, date range, page, limit, sort)
  const fetchActivities = useCallback(async (filters = {}) => {
    setLoading(true);
    setError(null);
    try {
      const data = await activityService.getActivities(filters);
      if (data.success) {
        setActivities(data.activities);
        setTotalActivities(data.total);
        setPages(data.pages);
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to fetch activities');
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch a single activity details
  const getActivity = async (id) => {
    setError(null);
    try {
      const data = await activityService.getActivityById(id);
      if (data.success) {
        return data.activity;
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to fetch activity details');
      throw err;
    }
  };

  // Create activity
  const createActivity = async (activityData) => {
    setLoading(true);
    setError(null);
    try {
      const data = await activityService.createActivity(activityData);
      if (data.success) {
        return { success: true, activity: data.activity };
      }
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Failed to create activity';
      setError(errMsg);
      return { success: false, message: errMsg };
    } finally {
      setLoading(false);
    }
  };

  // Update activity
  const updateActivity = async (id, activityData) => {
    setLoading(true);
    setError(null);
    try {
      const data = await activityService.updateActivity(id, activityData);
      if (data.success) {
        return { success: true, activity: data.activity };
      }
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Failed to update activity';
      setError(errMsg);
      return { success: false, message: errMsg };
    } finally {
      setLoading(false);
    }
  };

  // Delete activity
  const deleteActivity = async (id) => {
    setLoading(true);
    setError(null);
    try {
      const data = await activityService.deleteActivity(id);
      if (data.success) {
        return { success: true };
      }
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Failed to delete activity';
      setError(errMsg);
      return { success: false, message: errMsg };
    } finally {
      setLoading(false);
    }
  };

  return (
    <ActivityContext.Provider
      value={{
        activities,
        totalActivities,
        pages,
        loading,
        error,
        fetchActivities,
        getActivity,
        createActivity,
        updateActivity,
        deleteActivity,
      }}
    >
      {children}
    </ActivityContext.Provider>
  );
};

export const useActivities = () => {
  const context = useContext(ActivityContext);
  if (!context) {
    throw new Error('useActivities must be used within an ActivityProvider');
  }
  return context;
};
