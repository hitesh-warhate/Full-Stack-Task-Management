import { useState, useCallback } from 'react';
import goalService from '../services/goalService';

export const useGoals = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchGoals = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await goalService.getGoals();
      setGoals(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch goals');
    } finally {
      setLoading(false);
    }
  }, []);

  const addGoal = async (goalData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await goalService.createGoal(goalData);
      setGoals((prev) => [response.data, ...prev]);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create goal');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const editGoal = async (id, goalData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await goalService.updateGoal(id, goalData);
      setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, ...response.data } : g)));
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update goal');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const removeGoal = async (id) => {
    setLoading(true);
    setError(null);
    try {
      await goalService.deleteGoal(id);
      setGoals((prev) => prev.filter((g) => g.id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete goal');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    goals,
    loading,
    error,
    fetchGoals,
    addGoal,
    editGoal,
    removeGoal,
  };
};
