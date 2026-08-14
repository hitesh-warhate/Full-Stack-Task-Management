const taskService = require('../services/taskService');
const { successResponse, errorResponse } = require('../utils/responseUtils');

const createTask = async (req, res, next) => {
  try {
    const task = await taskService.createTask(req.body, req.user.id);
    successResponse(res, 201, 'Task created successfully', task);
  } catch (error) {
    next(error);
  }
};

const getTasks = async (req, res, next) => {
  try {
    const tasks = await taskService.getTasks(req.user.id);
    successResponse(res, 200, 'Tasks retrieved successfully', tasks);
  } catch (error) {
    next(error);
  }
};

const getTaskById = async (req, res, next) => {
  try {
    const task = await taskService.getTaskById(req.params.id, req.user.id);
    successResponse(res, 200, 'Task retrieved successfully', task);
  } catch (error) {
    if (error.message === 'Task not found') {
      return errorResponse(res, 404, error.message);
    }
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const task = await taskService.updateTask(req.params.id, req.user.id, req.body);
    successResponse(res, 200, 'Task updated successfully', task);
  } catch (error) {
    if (error.message === 'Task not found') {
      return errorResponse(res, 404, error.message);
    }
    next(error);
  }
};

const updateTaskStatus = async (req, res, next) => {
  try {
    const task = await taskService.updateTaskStatus(req.params.id, req.user.id, req.body.status);
    successResponse(res, 200, 'Task status updated successfully', task);
  } catch (error) {
    if (error.message === 'Task not found') {
      return errorResponse(res, 404, error.message);
    }
    next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    await taskService.deleteTask(req.params.id, req.user.id);
    successResponse(res, 200, 'Task deleted successfully', null);
  } catch (error) {
    if (error.message === 'Task not found') {
      return errorResponse(res, 404, error.message);
    }
    next(error);
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
};
