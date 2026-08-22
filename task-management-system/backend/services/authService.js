const userModel = require('../models/userModel');
const { hashPassword, comparePassword } = require('../utils/passwordUtils');
const generateToken = require('../utils/generateToken');

const registerUser = async (data) => {
  const { name, email, password } = data;

  const userExists = await userModel.getUserByEmail(email);
  if (userExists) {
    throw new Error('User already exists');
  }

  const hashedPassword = await hashPassword(password);
  const user = await userModel.createUser(name, email, hashedPassword);

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatar_url: user.avatar_url,
    xp: user.xp,
    level: user.level,
    token: generateToken(user.id),
  };
};

const loginUser = async (data) => {
  const { email, password } = data;

  const user = await userModel.getUserByEmail(email);
  if (!user) {
    throw new Error('Invalid email or password');
  }

  const isMatch = await comparePassword(password, user.password);
  if (!isMatch) {
    throw new Error('Invalid email or password');
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatar_url: user.avatar_url,
    xp: user.xp,
    level: user.level,
    token: generateToken(user.id),
  };
};

const getUserProfile = async (id) => {
  const user = await userModel.getUserById(id);
  if (!user) {
    throw new Error('User not found');
  }
  return user;
};

const updateProfileAvatar = async (id, file) => {
  if (!file) throw new Error('No file uploaded');
  const avatarUrl = `/uploads/${file.filename}`;
  const user = await userModel.updateAvatar(id, avatarUrl);
  return user;
};

const forgotPassword = async (email) => {
  const user = await userModel.getUserByEmail(email);
  if (!user) throw new Error('User not found');
  
  // Generate random 64-char token (for simplicity we can use standard crypto)
  const crypto = require('crypto');
  const token = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  const expires = new Date(Date.now() + 3600000); // 1 hour
  
  await userModel.setResetToken(email, hashedToken, expires);
  return token;
};

const resetPassword = async (token, newPassword) => {
  const crypto = require('crypto');
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  const user = await userModel.getUserByResetToken(hashedToken);
  if (!user) throw new Error('Invalid or expired token');
  
  const hashedPassword = await hashPassword(newPassword);
  await userModel.updatePassword(user.id, hashedPassword);
  return true;
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  updateProfileAvatar,
  forgotPassword,
  resetPassword,
};
