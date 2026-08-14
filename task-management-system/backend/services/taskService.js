const taskModel = require('../models/taskModel');

const createTask = async (data, userId) => {
  return await taskModel.createTask(data, userId);
};

const getTasks = async (userId) => {
  return await taskModel.getTasksByUser(userId);
};

const getTaskById = async (id, userId) => {
  const task = await taskModel.getTaskByIdAndUser(id, userId);
  if (!task) {
    throw new Error('Task not found');
  }
  return task;
};

const updateTask = async (id, userId, data) => {
  const task = await taskModel.getTaskByIdAndUser(id, userId);
  if (!task) {
    throw new Error('Task not found');
  }
  return await taskModel.updateTask(id, userId, data);
};

const updateTaskStatus = async (id, userId, status) => {
  const task = await taskModel.getTaskByIdAndUser(id, userId);
  if (!task) {
    throw new Error('Task not found');
  }
  return await taskModel.updateTaskStatus(id, userId, status);
};

const deleteTask = async (id, userId) => {
  const task = await taskModel.getTaskByIdAndUser(id, userId);
  if (!task) {
    throw new Error('Task not found');
  }
  await taskModel.deleteTask(id, userId);
  return { id };
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
};
