// setup-db.js
// Run once with "npm run setup-db" to create the scores table in Supabase
// and fill in the Santa Clara round. It reads DATABASE_URL from .env.
require('dotenv').config({ quiet: true });

const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is missing in backend/.env');
    process.exit(1);
  }

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  });
  await client.connect();

  // Run the two SQL files in order.
  for (const file of ['create-table.sql', 'seed-santa-clara.sql']) {
    const sql = fs.readFileSync(path.join(__dirname, 'sql', file), 'utf8');
    await client.query(sql);
    console.log(`Ran ${file}`);
  }

  const result = await client.query('SELECT COUNT(*) FROM scores');
  console.log(`The scores table now has ${result.rows[0].count} rows.`);
  await client.end();
}

main().catch((err) => {
  // Only print the message, never the connection string.
  console.error('Setup failed:', err.message);
  process.exit(1);
});
