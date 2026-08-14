import { useState, useCallback } from 'react';
import focusService from '../services/focusService';

export const useFocus = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await focusService.getSessions();
      setSessions(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch focus sessions');
    } finally {
      setLoading(false);
    }
  }, []);

  const saveSession = async (sessionData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await focusService.logSession(sessionData);
      setSessions(prev => [response.data.session, ...prev]);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to log focus session');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    sessions,
    loading,
    error,
    fetchSessions,
    saveSession
  };
};
