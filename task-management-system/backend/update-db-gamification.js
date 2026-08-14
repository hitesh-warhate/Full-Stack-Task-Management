require('dotenv').config();
const db = require('./config/database');

async function updateDBGamification() {
  try {
    console.log('Connecting to database...');

    console.log('Altering users table to add xp and level...');
    try {
      await db.query(`ALTER TABLE users ADD COLUMN xp INTEGER DEFAULT 0;`);
      await db.query(`ALTER TABLE users ADD COLUMN level INTEGER DEFAULT 1;`);
      console.log('Successfully added xp and level to users table.');
    } catch (err) {
      if (err.code === '42701') {
        console.log('Columns xp/level already exist in users table. Skipping.');
      } else {
        throw err;
      }
    }

    console.log('Creating achievements table...');
    await db.query(`
      CREATE TABLE IF NOT EXISTS achievements (
          id SERIAL PRIMARY KEY,
          title VARCHAR(200) NOT NULL,
          description TEXT,
          icon VARCHAR(50) DEFAULT 'Award',
          xp_reward INTEGER DEFAULT 10,
          condition_type VARCHAR(50) NOT NULL,
          condition_value INTEGER NOT NULL
      );
    `);

    // Insert some default achievements if none exist
    const countRes = await db.query('SELECT COUNT(*) FROM achievements');
    if (parseInt(countRes.rows[0].count) === 0) {
      console.log('Inserting default achievements...');
      await db.query(`
        INSERT INTO achievements (title, description, icon, xp_reward, condition_type, condition_value) VALUES
        ('First Steps', 'Complete your first task', 'Trophy', 50, 'tasks_completed', 1),
        ('Getting Things Done', 'Complete 10 tasks', 'Star', 100, 'tasks_completed', 10),
        ('Task Master', 'Complete 50 tasks', 'Crown', 500, 'tasks_completed', 50),
        ('Goal Setter', 'Create your first goal', 'Target', 50, 'goals_created', 1),
        ('Project Manager', 'Create 3 projects', 'Folder', 100, 'projects_created', 3)
      `);
    }

    console.log('Creating user_achievements table...');
    await db.query(`
      CREATE TABLE IF NOT EXISTS user_achievements (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          achievement_id INTEGER NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
          earned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          UNIQUE(user_id, achievement_id)
      );
    `);

    console.log('Database schema successfully updated with gamification!');
    process.exit(0);
  } catch (error) {
    console.error('Error updating database schema:', error);
    process.exit(1);
  }
}

updateDBGamification();
