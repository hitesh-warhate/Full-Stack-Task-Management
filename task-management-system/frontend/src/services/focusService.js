import api from './api';

const logSession = (sessionData) => {
  return api.post('/focus', sessionData);
};

const getSessions = () => {
  return api.get('/focus');
};

const focusService = {
  logSession,
  getSessions
};

export default focusService;
