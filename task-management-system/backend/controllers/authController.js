const authService = require('../services/authService');
const { successResponse, errorResponse } = require('../utils/responseUtils');

const register = async (req, res, next) => {
  try {
    const user = await authService.registerUser(req.body);
    successResponse(res, 201, 'User registered successfully', user);
  } catch (error) {
    if (error.message === 'User already exists') {
      return errorResponse(res, 400, error.message);
    }
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const user = await authService.loginUser(req.body);
    successResponse(res, 200, 'Login successful', user);
  } catch (error) {
    if (error.message === 'Invalid email or password') {
      return errorResponse(res, 401, error.message);
    }
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await authService.getUserProfile(req.user.id);
    successResponse(res, 200, 'User retrieved successfully', user);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
};
