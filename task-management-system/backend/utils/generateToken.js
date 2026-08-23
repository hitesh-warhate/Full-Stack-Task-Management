const jwt = require('jsonwebtoken');
const env = require('../config/env');
const crypto = require('crypto');

const generateAccessToken = (id) => {
  return jwt.sign({ id }, env.jwtSecret, {
    expiresIn: '15m', // Short-lived access token
  });
};

const generateRefreshToken = (id) => {
  // Generate a secure random token instead of JWT for refresh tokens, or use JWT.
  // Using a random token stored in DB is more secure as it can be easily revoked.
  return crypto.randomBytes(40).toString('hex');
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
};
