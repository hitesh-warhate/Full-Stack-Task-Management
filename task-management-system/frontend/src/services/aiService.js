import api from './api';

const chat = (message) => {
  return api.post('/ai/chat', { message });
};

const getReminder = () => {
  return api.get('/ai/reminder');
};

const aiService = {
  chat,
  getReminder
};

export default aiService;
