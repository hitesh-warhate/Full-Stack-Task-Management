import { useState, useCallback } from 'react';
import aiService from '../services/aiService';

export const useAi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const sendMessage = async (message) => {
    setLoading(true);
    setError(null);
    try {
      const response = await aiService.chat(message);
      return response.data.response;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to communicate with AI');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getLoginReminder = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await aiService.getReminder();
      return response.data.reminder;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch reminder');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    sendMessage,
    getLoginReminder
  };
};
