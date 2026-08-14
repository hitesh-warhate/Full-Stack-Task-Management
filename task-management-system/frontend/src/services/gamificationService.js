import api from './api';

const getStats = () => {
  return api.get('/gamification');
};

const gamificationService = {
  getStats
};

export default gamificationService;
