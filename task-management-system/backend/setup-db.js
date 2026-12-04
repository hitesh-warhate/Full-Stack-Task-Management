// One-shot database setup: loads database/schema.sql, then runs every migration in order.
// Safe to re-run (all steps are idempotent). Usage: npm run db:setup
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { pool } = require('./config/database');

const MIGRATIONS = [
  'update-db.js',
  'update-db-auth.js',
  'update-db-gamification.js',
  'update-db-focus.js',
  'update-db-notifications.js',
  'update-db-goals.js',
  'update-db-integrations.js',
  'migrate.js',
];

(async () => {
  try {
    console.log('Loading database/schema.sql...');
    await pool.query(fs.readFileSync(path.join(__dirname, 'database', 'schema.sql'), 'utf8'));
    await pool.end();

    for (const file of MIGRATIONS) {
      console.log(`\n== ${file}`);
      execFileSync(process.execPath, [path.join(__dirname, file)], { stdio: 'inherit', env: process.env });
    }
    console.log('\nDatabase setup complete.');
  } catch (err) {
    console.error('Database setup failed:', err.message);
    process.exit(1);
  }
})();
