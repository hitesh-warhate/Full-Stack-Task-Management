require('dotenv').config();
const db = require('./config/database');
const crypto = require('crypto');

async function updateDBIntegrations() {
  try {
    console.log('Connecting to database...');
    
    // 1. Add github_pr_url to tasks
    console.log('Altering tasks table to add github_pr_url...');
    try {
      await db.query(`ALTER TABLE tasks ADD COLUMN github_pr_url VARCHAR(255);`);
      console.log('Successfully added github_pr_url to tasks table.');
    } catch (err) {
      if (err.code === '42701') {
        console.log('Column github_pr_url already exists in tasks table. Skipping.');
      } else {
        throw err;
      }
    }

    // 2. Add discord_webhook_url to users
    console.log('Altering users table to add discord_webhook_url...');
    try {
      await db.query(`ALTER TABLE users ADD COLUMN discord_webhook_url VARCHAR(255);`);
      console.log('Successfully added discord_webhook_url to users table.');
    } catch (err) {
      if (err.code === '42701') {
        console.log('Column discord_webhook_url already exists in users table. Skipping.');
      } else {
        throw err;
      }
    }

    // 3. Add gcal_sync_token to users
    console.log('Altering users table to add gcal_sync_token...');
    try {
      await db.query(`ALTER TABLE users ADD COLUMN gcal_sync_token VARCHAR(255);`);
      console.log('Successfully added gcal_sync_token to users table.');
      
      // Generate sync tokens for existing users
      const users = await db.query('SELECT id FROM users WHERE gcal_sync_token IS NULL');
      for (const user of users.rows) {
        const token = crypto.randomBytes(16).toString('hex');
        await db.query('UPDATE users SET gcal_sync_token = $1 WHERE id = $2', [token, user.id]);
      }
      console.log('Generated sync tokens for existing users.');
      
    } catch (err) {
      if (err.code === '42701') {
        console.log('Column gcal_sync_token already exists in users table. Skipping.');
      } else {
        throw err;
      }
    }

    console.log('Database schema successfully updated with integration fields!');
    process.exit(0);
  } catch (error) {
    console.error('Error updating database schema:', error);
    process.exit(1);
  }
}

updateDBIntegrations();
