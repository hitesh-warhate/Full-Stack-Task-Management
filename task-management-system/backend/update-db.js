require('dotenv').config();
const db = require('./config/database');

async function updateDB() {
  try {
    console.log('Connecting to database...');
    
    console.log('Creating projects table...');
    await db.query(`
      CREATE TABLE IF NOT EXISTS projects (
          id SERIAL PRIMARY KEY,
          name VARCHAR(200) NOT NULL,
          description TEXT,
          color VARCHAR(20) DEFAULT 'blue',
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('Altering tasks table to add project_id...');
    try {
      await db.query(`ALTER TABLE tasks ADD COLUMN project_id INTEGER REFERENCES projects(id) ON DELETE SET NULL;`);
      console.log('Successfully added project_id to tasks table.');
    } catch (err) {
      if (err.code === '42701') {
        console.log('Column project_id already exists in tasks table. Skipping.');
      } else {
        throw err;
      }
    }

    console.log('Creating subtasks table...');
    await db.query(`
      CREATE TABLE IF NOT EXISTS subtasks (
          id SERIAL PRIMARY KEY,
          title VARCHAR(200) NOT NULL,
          is_completed BOOLEAN DEFAULT FALSE,
          task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('Database schema successfully updated!');
    process.exit(0);
  } catch (error) {
    console.error('Error updating database schema:', error);
    process.exit(1);
  }
}

updateDB();
