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
  const result = await db.query('SELECT id, name, email, avatar_url, created_at, discord_webhook_url, gcal_sync_token FROM users WHERE id = $1', [id]);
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
};
