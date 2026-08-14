const validateTask = (data) => {
  const { title, status, priority } = data;
  
  if (!title || title.trim() === '') {
    throw new Error('Title is required');
  }

  if (status && !['pending', 'in-progress', 'completed'].includes(status)) {
    throw new Error('Invalid status');
  }

  if (priority && !['low', 'medium', 'high'].includes(priority)) {
    throw new Error('Invalid priority');
  }
};

module.exports = {
  validateTask,
};
