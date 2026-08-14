import api from './api';

const getNotifications = () => {
  return api.get('/notifications');
};

const markAsRead = (id) => {
  return api.put(`/notifications/${id}/read`);
};

const markAllAsRead = () => {
  return api.post('/notifications/read-all');
};

const notificationService = {
  getNotifications,
  markAsRead,
  markAllAsRead
};

export default notificationService;
