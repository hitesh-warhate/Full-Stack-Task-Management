import api from './api';

const getGoals = () => {
  return api.get('/goals');
};

const createGoal = (goalData) => {
  return api.post('/goals', goalData);
};

const updateGoal = (id, goalData) => {
  return api.put(`/goals/${id}`, goalData);
};

const deleteGoal = (id) => {
  return api.delete(`/goals/${id}`);
};

const goalService = {
  getGoals,
  createGoal,
  updateGoal,
  deleteGoal
};

export default goalService;
