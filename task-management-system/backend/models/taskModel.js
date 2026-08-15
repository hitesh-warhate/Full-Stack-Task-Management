const db = require('../config/database');

const createTask = async (taskData, userId) => {
  const { title, description, status = 'pending', priority = 'medium', due_date, project_id, goal_id } = taskData;
  const result = await db.query(
    `INSERT INTO tasks (title, description, status, priority, due_date, project_id, goal_id, user_id) 
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
    [title, description, status, priority, due_date, project_id || null, goal_id || null, userId]
  );
  return result.rows[0];
};

const getTasksByUser = async (userId) => {
  const result = await db.query(
    'SELECT * FROM tasks WHERE user_id = $1 ORDER BY created_at DESC',
    [userId]
  );
  return result.rows;
};

const getTaskByIdAndUser = async (id, userId) => {
  const result = await db.query(
    'SELECT * FROM tasks WHERE id = $1 AND user_id = $2',
    [id, userId]
  );
  return result.rows[0];
};

const updateTask = async (id, userId, updateData) => {
  const fields = [];
  const values = [];
  let i = 1;
  
  for (const [key, value] of Object.entries(updateData)) {
    if (['title', 'description', 'status', 'priority', 'due_date', 'project_id', 'goal_id'].includes(key)) {
      fields.push(`${key} = $${i}`);
      values.push(value);
      i++;
    }
  }

  if (fields.length === 0) {
    return await getTaskByIdAndUser(id, userId);
  }

  fields.push(`updated_at = CURRENT_TIMESTAMP`);
  
  const query = `
    UPDATE tasks 
    SET ${fields.join(', ')} 
    WHERE id = $${i} AND user_id = $${i+1} 
    RETURNING *
  `;
  
  values.push(id, userId);
  
  const result = await db.query(query, values);
  return result.rows[0];
};

const updateTaskStatus = async (id, userId, status) => {
  const result = await db.query(
    `UPDATE tasks SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 AND user_id = $3 RETURNING *`,
    [status, id, userId]
  );
  return result.rows[0];
};

const deleteTask = async (id, userId) => {
  const result = await db.query(
    'DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING id',
    [id, userId]
  );
  return result.rows[0];
};

module.exports = {
  createTask,
  getTasksByUser,
  getTaskByIdAndUser,
  updateTask,
  updateTaskStatus,
  deleteTask,
};
