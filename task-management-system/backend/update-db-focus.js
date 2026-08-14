require('dotenv').config();
const db = require('./config/database');

async function updateDBFocus() {
  try {
    console.log('Connecting to database...');

    console.log('Creating focus_sessions table...');
    await db.query(`
      CREATE TABLE IF NOT EXISTS focus_sessions (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          task_id INTEGER REFERENCES tasks(id) ON DELETE SET NULL,
          duration_minutes INTEGER NOT NULL,
          start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          end_time TIMESTAMP
      );
    `);

    // Let's also add an achievement for focus mode to the gamification
    console.log('Inserting focus mode achievement...');
    try {
      await db.query(`
        INSERT INTO achievements (title, description, icon, xp_reward, condition_type, condition_value)
        VALUES ('Deep Focus', 'Complete your first focus session', 'Timer', 50, 'focus_sessions_completed', 1)
        ON CONFLICT DO NOTHING;
      `);
    } catch (e) {
      console.log('Focus achievement might already exist or table constraint missing. Proceeding.');
    }

    console.log('Database schema successfully updated with Focus Mode!');
    process.exit(0);
  } catch (error) {
    console.error('Error updating database schema:', error);
    process.exit(1);
  }
}

updateDBFocus();
