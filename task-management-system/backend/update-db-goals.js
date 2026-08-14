require('dotenv').config();
const db = require('./config/database');

async function updateDBGoals() {
  try {
    console.log('Connecting to database...');
    
    console.log('Creating goals table...');
    await db.query(`
      CREATE TABLE IF NOT EXISTS goals (
          id SERIAL PRIMARY KEY,
          title VARCHAR(200) NOT NULL,
          target_date DATE,
          progress INTEGER DEFAULT 0,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Let's add a goal_id to tasks to link tasks to goals
    console.log('Altering tasks table to add goal_id...');
    try {
      await db.query(`ALTER TABLE tasks ADD COLUMN goal_id INTEGER REFERENCES goals(id) ON DELETE SET NULL;`);
      console.log('Successfully added goal_id to tasks table.');
    } catch (err) {
      if (err.code === '42701') {
        console.log('Column goal_id already exists in tasks table. Skipping.');
      } else {
        throw err;
      }
    }

    console.log('Database schema successfully updated with goals!');
    process.exit(0);
  } catch (error) {
    console.error('Error updating database schema:', error);
    process.exit(1);
  }
}

updateDBGoals();
