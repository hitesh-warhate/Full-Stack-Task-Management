const db = require('../config/database');

const createGoal = async (goalData, userId) => {
  const { title, target_date } = goalData;
  const result = await db.query(
    `INSERT INTO goals (title, target_date, user_id) 
     VALUES ($1, $2, $3) RETURNING *`,
    [title, target_date || null, userId]
  );
  return result.rows[0];
};

const getGoalsByUser = async (userId) => {
  const result = await db.query(
    `SELECT g.*, 
     (SELECT COUNT(*) FROM tasks t WHERE t.goal_id = g.id) as total_tasks,
     (SELECT COUNT(*) FROM tasks t WHERE t.goal_id = g.id AND t.status = 'completed') as completed_tasks
     FROM goals g 
     WHERE g.user_id = $1 ORDER BY g.created_at DESC`,
    [userId]
  );
  
  // Calculate progress on the fly
  return result.rows.map(goal => {
    const total = parseInt(goal.total_tasks) || 0;
    const completed = parseInt(goal.completed_tasks) || 0;
    goal.progress = total > 0 ? Math.round((completed / total) * 100) : 0;
    return goal;
  });
};

const updateGoal = async (id, userId, updateData) => {
  const { title, target_date } = updateData;
  const result = await db.query(
    `UPDATE goals 
     SET title = COALESCE($1, title), 
         target_date = COALESCE($2, target_date), 
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $3 AND user_id = $4 RETURNING *`,
    [title, target_date, id, userId]
  );
  return result.rows[0];
};

const deleteGoal = async (id, userId) => {
  const result = await db.query(
    'DELETE FROM goals WHERE id = $1 AND user_id = $2 RETURNING id',
    [id, userId]
  );
  return result.rows[0];
};

module.exports = {
  createGoal,
  getGoalsByUser,
  updateGoal,
  deleteGoal
};
