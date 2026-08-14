const db = require('../config/database');

const getUserStats = async (userId) => {
  const result = await db.query(
    `SELECT id, name, email, xp, level FROM users WHERE id = $1`,
    [userId]
  );
  return result.rows[0];
};

const getUserAchievements = async (userId) => {
  const result = await db.query(
    `SELECT a.*, ua.earned_at 
     FROM achievements a
     JOIN user_achievements ua ON a.id = ua.achievement_id
     WHERE ua.user_id = $1
     ORDER BY ua.earned_at DESC`,
    [userId]
  );
  return result.rows;
};

const getAllAchievements = async () => {
  const result = await db.query('SELECT * FROM achievements ORDER BY condition_value ASC');
  return result.rows;
};

// Internal function called by task completions
const addXP = async (userId, amount) => {
  // Add XP and potentially level up
  const current = await getUserStats(userId);
  let newXp = current.xp + amount;
  let newLevel = current.level;
  
  // Simple leveling formula: Level = floor(sqrt(xp) / 10) + 1
  // Meaning: Level 2 at 100XP, Level 3 at 400XP, Level 4 at 900XP
  const calculatedLevel = Math.floor(Math.sqrt(newXp) / 10) + 1;
  if (calculatedLevel > newLevel) {
    newLevel = calculatedLevel;
  }

  const result = await db.query(
    `UPDATE users SET xp = $1, level = $2 WHERE id = $3 RETURNING xp, level`,
    [newXp, newLevel, userId]
  );
  return result.rows[0];
};

// Check for newly unlocked achievements
const checkAchievements = async (userId) => {
  // Get counts
  const tasksRes = await db.query(`SELECT COUNT(*) FROM tasks WHERE user_id = $1 AND status = 'completed'`, [userId]);
  const goalsRes = await db.query(`SELECT COUNT(*) FROM goals WHERE user_id = $1`, [userId]);
  const projectsRes = await db.query(`SELECT COUNT(*) FROM projects WHERE user_id = $1`, [userId]);
  
  const stats = {
    tasks_completed: parseInt(tasksRes.rows[0].count),
    goals_created: parseInt(goalsRes.rows[0].count),
    projects_created: parseInt(projectsRes.rows[0].count)
  };

  const allAchievements = await getAllAchievements();
  const earned = await getUserAchievements(userId);
  const earnedIds = new Set(earned.map(e => e.id));

  let newlyEarned = [];

  for (const ach of allAchievements) {
    if (!earnedIds.has(ach.id)) {
      if (stats[ach.condition_type] !== undefined && stats[ach.condition_type] >= ach.condition_value) {
        // Unlock it!
        await db.query(
          `INSERT INTO user_achievements (user_id, achievement_id) VALUES ($1, $2)`,
          [userId, ach.id]
        );
        // Award XP
        await addXP(userId, ach.xp_reward);
        newlyEarned.push(ach);
      }
    }
  }

  return newlyEarned;
};

module.exports = {
  getUserStats,
  getUserAchievements,
  getAllAchievements,
  addXP,
  checkAchievements
};
