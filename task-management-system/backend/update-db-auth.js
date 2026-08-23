require('dotenv').config();
const db = require('./config/database');

async function updateDBAuth() {
  try {
    console.log('Connecting to database...');
    
    console.log('Altering users table for 2FA...');
    try {
      await db.query(`ALTER TABLE users ADD COLUMN two_factor_secret VARCHAR(255);`);
      await db.query(`ALTER TABLE users ADD COLUMN is_two_factor_enabled BOOLEAN DEFAULT FALSE;`);
      console.log('Successfully added 2FA columns to users table.');
    } catch (err) {
      if (err.code === '42701') {
        console.log('2FA columns already exist in users table. Skipping.');
      } else {
        throw err;
      }
    }

    console.log('Creating refresh_tokens table...');
    await db.query(`
      CREATE TABLE IF NOT EXISTS refresh_tokens (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          token VARCHAR(255) NOT NULL,
          expires_at TIMESTAMP NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('Successfully created refresh_tokens table.');

    console.log('Database schema successfully updated for auth enhancements!');
    process.exit(0);
  } catch (error) {
    console.error('Error updating database schema:', error);
    process.exit(1);
  }
}

updateDBAuth();
