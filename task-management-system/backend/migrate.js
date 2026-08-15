const { pool } = require('./config/database');
async function run() {
  try {
    await pool.query(`
      ALTER TABLE users
      ADD COLUMN IF NOT EXISTS avatar_url VARCHAR(255),
      ADD COLUMN IF NOT EXISTS reset_password_token VARCHAR(255),
      ADD COLUMN IF NOT EXISTS reset_password_expires TIMESTAMP;
    `);
    console.log('Successfully altered users table.');
  } catch (err) {
    console.error('Error altering table:', err);
  } finally {
    pool.end();
  }
}

run();
