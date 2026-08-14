import { useState, useCallback } from 'react';
import gamificationService from '../services/gamificationService';

export const useGamification = () => {
  const [stats, setStats] = useState(null);
  const [earned, setEarned] = useState([]);
  const [all, setAll] = useState([]);
  const [newlyEarned, setNewlyEarned] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await gamificationService.getStats();
      setStats(response.data.stats);
      setEarned(response.data.earned);
      setAll(response.data.all);
      setNewlyEarned(response.data.newlyEarned);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch gamification stats');
    } finally {
      setLoading(false);
    }
  }, []);

  const clearNewlyEarned = useCallback(() => {
    setNewlyEarned([]);
  }, []);

  return {
    stats,
    earned,
    all,
    newlyEarned,
    loading,
    error,
    fetchStats,
    clearNewlyEarned
  };
};
