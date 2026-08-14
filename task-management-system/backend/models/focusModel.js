const db = require('../config/database');
const { addXP } = require('./gamificationModel');

const logSession = async (sessionData, userId) => {
  const { task_id, duration_minutes } = sessionData;
  const result = await db.query(
    `INSERT INTO focus_sessions (user_id, task_id, duration_minutes, start_time, end_time) 
     VALUES ($1, $2, $3, CURRENT_TIMESTAMP - interval '1 minute' * $3, CURRENT_TIMESTAMP) RETURNING *`,
    [userId, task_id || null, duration_minutes]
  );
  
  // Award XP for focusing (e.g., 2 XP per minute)
  const xpReward = duration_minutes * 2;
  await addXP(userId, xpReward);

  return { session: result.rows[0], xpReward };
};

const getSessionsByUser = async (userId) => {
  const result = await db.query(
    `SELECT fs.*, t.title as task_title 
     FROM focus_sessions fs
     LEFT JOIN tasks t ON fs.task_id = t.id
     WHERE fs.user_id = $1 
     ORDER BY fs.start_time DESC`,
    [userId]
  );
  return result.rows;
};

module.exports = {
  logSession,
  getSessionsByUser
};
