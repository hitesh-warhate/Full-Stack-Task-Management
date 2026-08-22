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

const uploadProfilePicture = async (req, res, next) => {
  try {
    const user = await authService.updateProfileAvatar(req.user.id, req.file);
    successResponse(res, 200, 'Profile picture updated successfully', user);
  } catch (error) {
    next(error);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return errorResponse(res, 400, 'Email is required');
    }
    const token = await authService.forgotPassword(email);
    
    // Log for debugging
    console.log(`[DEV ONLY] Password reset token for ${email}: ${token}`);
    
    const isDemoMode = process.env.DEMO_PASSWORD_RESET === 'true';

    if (isDemoMode) {
      successResponse(res, 200, 'Password reset instructions generated', { resetToken: token });
    } else {
      successResponse(res, 200, 'If that email exists, password reset instructions have been sent');
    }
  } catch (error) {
    if (error.message === 'User not found') {
      // Don't leak whether the user exists or not
      return successResponse(res, 200, 'If that email exists, password reset instructions have been sent');
    }
    next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return errorResponse(res, 400, 'Token and new password are required');
    }
    
    await authService.resetPassword(token, newPassword);
    successResponse(res, 200, 'Password has been successfully reset');
  } catch (error) {
    if (error.message === 'Invalid or expired token') {
      return errorResponse(res, 400, error.message);
    }
    next(error);
  }
};

const updateIntegrations = async (req, res, next) => {
  try {
    const { discord_webhook_url } = req.body;
    const userModel = require('../models/userModel');
    
    if (discord_webhook_url !== undefined) {
      await userModel.updateDiscordWebhook(req.user.id, discord_webhook_url);
    }
    
    const updatedUser = await userModel.getUserById(req.user.id);
    successResponse(res, 200, 'Integrations updated successfully', updatedUser);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  uploadProfilePicture,
  forgotPassword,
  resetPassword,
  updateIntegrations
};
