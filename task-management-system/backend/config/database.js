const { Pool } = require('pg');
const env = require('./env');

function useSsl(url) {
  if (process.env.DATABASE_SSL) return process.env.DATABASE_SSL === 'true';
  if (!url) return false;
  try {
    return !['localhost', '127.0.0.1', '::1'].includes(new URL(url).hostname);
  } catch {
    return false;
  }
}

const pool = new Pool({
  connectionString: env.dbUrl,
  // Hosted Postgres (Supabase) requires SSL; local Postgres usually has it off.
  // Enabled automatically for non-local hosts, or force with DATABASE_SSL=true/false.
  ssl: useSsl(env.dbUrl) ? { rejectUnauthorized: false } : false,
});

pool.on('error', (err, client) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

const query = async (text, params) => {
  const start = Date.now();
  const res = await pool.query(text, params);
  const duration = Date.now() - start;
  // console.log('executed query', { text, duration, rows: res.rowCount });
  return res;
};

module.exports = {
  query,
  pool,
};
