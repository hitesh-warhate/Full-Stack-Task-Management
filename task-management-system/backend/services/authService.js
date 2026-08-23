const userModel = require('../models/userModel');
const { hashPassword, comparePassword } = require('../utils/passwordUtils');
const { generateAccessToken, generateRefreshToken } = require('../utils/generateToken');
const { authenticator } = require('otplib');
const qrcode = require('qrcode');

const registerUser = async (data) => {
  const { name, email, password } = data;

  const userExists = await userModel.getUserByEmail(email);
  if (userExists) {
    throw new Error('User already exists');
  }

  const hashedPassword = await hashPassword(password);
  const user = await userModel.createUser(name, email, hashedPassword);

  const accessToken = generateAccessToken(user.id);
  const refreshToken = generateRefreshToken();
  
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  await userModel.saveRefreshToken(user.id, refreshToken, expiresAt);

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatar_url: user.avatar_url,
    xp: user.xp,
    level: user.level,
    accessToken,
    refreshToken,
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

  const fullUser = await userModel.getUserById(user.id);

  if (fullUser.is_two_factor_enabled) {
    // Return a temporary payload indicating 2FA is required
    return {
      requires2fa: true,
      userId: user.id,
    };
  }

  const accessToken = generateAccessToken(user.id);
  const refreshToken = generateRefreshToken();
  
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  await userModel.saveRefreshToken(user.id, refreshToken, expiresAt);

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatar_url: user.avatar_url,
    xp: user.xp,
    level: user.level,
    accessToken,
    refreshToken,
  };
};

const refreshAccessToken = async (token) => {
  const dbToken = await userModel.findRefreshToken(token);
  if (!dbToken) {
    throw new Error('Invalid refresh token');
  }

  const user = await userModel.getUserById(dbToken.user_id);
  if (!user) {
    throw new Error('User not found');
  }

  const accessToken = generateAccessToken(user.id);
  return { accessToken };
};

const logoutUser = async (token) => {
  if (token) {
    await userModel.deleteRefreshToken(token);
  }
};

const setup2FA = async (userId, email) => {
  const secret = authenticator.generateSecret();
  await userModel.set2FASecret(userId, secret);
  
  const otpauth = authenticator.keyuri(email, 'TaskFlow', secret);
  const qrCodeUrl = await qrcode.toDataURL(otpauth);
  
  return { secret, qrCodeUrl };
};

const verify2FA = async (userId, token) => {
  const user = await userModel.getUserByEmail(userId); // wait, need to fetch full user row for secret. Let's use a custom query or modify getUserById.
  // Actually, getUserById doesn't return two_factor_secret. Let's use db directly or add it.
  const db = require('../config/database');
  const result = await db.query('SELECT two_factor_secret FROM users WHERE id = $1', [userId]);
  const secret = result.rows[0]?.two_factor_secret;

  if (!secret) throw new Error('2FA secret not found');

  const isValid = authenticator.verify({ token, secret });
  if (!isValid) throw new Error('Invalid 2FA code');

  await userModel.enable2FA(userId);
  return true;
};

const verify2FALogin = async (userId, token) => {
  const db = require('../config/database');
  const result = await db.query('SELECT * FROM users WHERE id = $1', [userId]);
  const user = result.rows[0];

  if (!user || !user.is_two_factor_enabled) throw new Error('2FA not enabled for this user');

  const isValid = authenticator.verify({ token, secret: user.two_factor_secret });
  if (!isValid) throw new Error('Invalid 2FA code');

  const accessToken = generateAccessToken(user.id);
  const refreshToken = generateRefreshToken();
  
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  await userModel.saveRefreshToken(user.id, refreshToken, expiresAt);

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatar_url: user.avatar_url,
    xp: user.xp,
    level: user.level,
    accessToken,
    refreshToken,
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
  refreshAccessToken,
  logoutUser,
  setup2FA,
  verify2FA,
  verify2FALogin,
};
