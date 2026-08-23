const db = require('../config/database');

const createUser = async (name, email, hashedPassword) => {
  const result = await db.query(
    'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email, created_at',
    [name, email, hashedPassword]
  );
  return result.rows[0];
};

const getUserByEmail = async (email) => {
  const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
  return result.rows[0];
};

const getUserById = async (id) => {
  const result = await db.query('SELECT id, name, email, avatar_url, created_at, discord_webhook_url, gcal_sync_token, is_two_factor_enabled FROM users WHERE id = $1', [id]);
  return result.rows[0];
};

const updateAvatar = async (id, avatarUrl) => {
  const result = await db.query(
    'UPDATE users SET avatar_url = $1 WHERE id = $2 RETURNING id, name, email, avatar_url',
    [avatarUrl, id]
  );
  return result.rows[0];
};

const setResetToken = async (email, token, expires) => {
  const result = await db.query(
    'UPDATE users SET reset_password_token = $1, reset_password_expires = $2 WHERE email = $3 RETURNING id',
    [token, expires, email]
  );
  return result.rowCount > 0;
};

const getUserByResetToken = async (token) => {
  const result = await db.query(
    'SELECT * FROM users WHERE reset_password_token = $1 AND reset_password_expires > NOW()',
    [token]
  );
  return result.rows[0];
};

const updatePassword = async (id, hashedPassword) => {
  const result = await db.query(
    'UPDATE users SET password = $1, reset_password_token = NULL, reset_password_expires = NULL WHERE id = $2',
    [hashedPassword, id]
  );
  return result.rowCount > 0;
};

const updateDiscordWebhook = async (id, webhookUrl) => {
  const result = await db.query(
    'UPDATE users SET discord_webhook_url = $1 WHERE id = $2 RETURNING id, discord_webhook_url',
    [webhookUrl, id]
  );
  return result.rows[0];
};

const getUserByGcalToken = async (token) => {
  const result = await db.query('SELECT * FROM users WHERE gcal_sync_token = $1', [token]);
  return result.rows[0];
};

// Refresh Token Functions
const saveRefreshToken = async (userId, token, expiresAt) => {
  const result = await db.query(
    'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1, $2, $3) RETURNING id',
    [userId, token, expiresAt]
  );
  return result.rows[0];
};

const findRefreshToken = async (token) => {
  const result = await db.query(
    'SELECT * FROM refresh_tokens WHERE token = $1 AND expires_at > NOW()',
    [token]
  );
  return result.rows[0];
};

const deleteRefreshToken = async (token) => {
  const result = await db.query('DELETE FROM refresh_tokens WHERE token = $1', [token]);
  return result.rowCount > 0;
};

// 2FA Functions
const set2FASecret = async (userId, secret) => {
  const result = await db.query(
    'UPDATE users SET two_factor_secret = $1 WHERE id = $2 RETURNING id',
    [secret, userId]
  );
  return result.rowCount > 0;
};

const enable2FA = async (userId) => {
  const result = await db.query(
    'UPDATE users SET is_two_factor_enabled = TRUE WHERE id = $1 RETURNING id',
    [userId]
  );
  return result.rowCount > 0;
};

const disable2FA = async (userId) => {
  const result = await db.query(
    'UPDATE users SET is_two_factor_enabled = FALSE, two_factor_secret = NULL WHERE id = $1 RETURNING id',
    [userId]
  );
  return result.rowCount > 0;
};

module.exports = {
  createUser,
  getUserByEmail,
  getUserById,
  updateAvatar,
  setResetToken,
  getUserByResetToken,
  updatePassword,
  updateDiscordWebhook,
  getUserByGcalToken,
  saveRefreshToken,
  findRefreshToken,
  deleteRefreshToken,
  set2FASecret,
  enable2FA,
  disable2FA,
};
