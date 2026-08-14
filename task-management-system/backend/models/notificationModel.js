const db = require('../config/database');

const createNotification = async (userId, title, message, type = 'info') => {
  const result = await db.query(
    `INSERT INTO notifications (user_id, title, message, type) 
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [userId, title, message, type]
  );
  return result.rows[0];
};

const getNotificationsByUser = async (userId) => {
  const result = await db.query(
    `SELECT * FROM notifications 
     WHERE user_id = $1 
     ORDER BY created_at DESC 
     LIMIT 50`,
    [userId]
  );
  return result.rows;
};

const markAsRead = async (id, userId) => {
  const result = await db.query(
    `UPDATE notifications SET is_read = TRUE 
     WHERE id = $1 AND user_id = $2 RETURNING *`,
    [id, userId]
  );
  return result.rows[0];
};

const markAllAsRead = async (userId) => {
  await db.query(
    `UPDATE notifications SET is_read = TRUE WHERE user_id = $1`,
    [userId]
  );
  return true;
};

module.exports = {
  createNotification,
  getNotificationsByUser,
  markAsRead,
  markAllAsRead
};
