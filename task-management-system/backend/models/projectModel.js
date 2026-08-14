const db = require('../config/database');

const createProject = async (projectData, userId) => {
  const { name, description, color = 'blue' } = projectData;
  const result = await db.query(
    `INSERT INTO projects (name, description, color, user_id) 
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [name, description, color, userId]
  );
  return result.rows[0];
};

const getProjectsByUser = async (userId) => {
  const result = await db.query(
    `SELECT p.*, 
     (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id) as total_tasks,
     (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id AND t.status = 'completed') as completed_tasks
     FROM projects p 
     WHERE p.user_id = $1 ORDER BY p.created_at DESC`,
    [userId]
  );
  return result.rows;
};

const updateProject = async (id, userId, updateData) => {
  const { name, description, color } = updateData;
  const result = await db.query(
    `UPDATE projects 
     SET name = COALESCE($1, name), 
         description = COALESCE($2, description), 
         color = COALESCE($3, color), 
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $4 AND user_id = $5 RETURNING *`,
    [name, description, color, id, userId]
  );
  return result.rows[0];
};

const deleteProject = async (id, userId) => {
  const result = await db.query(
    'DELETE FROM projects WHERE id = $1 AND user_id = $2 RETURNING id',
    [id, userId]
  );
  return result.rows[0];
};

module.exports = {
  createProject,
  getProjectsByUser,
  updateProject,
  deleteProject
};
