import api from './api';

const getAnalytics = () => {
  return api.get('/analytics');
};

const analyticsService = {
  getAnalytics
};

export default analyticsService;
