// store.js
// This is the ONLY file that knows where scores are saved.
// The rest of the backend just calls getScores() and saveScore().
//
// Two ways to save:
//   - If DATABASE_URL is set (in .env or on Vercel): Supabase Postgres.
//   - If not: a local JSON file (data/scores.local.json). Handy for testing.

const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const useDatabase = Boolean(process.env.DATABASE_URL);

/* ---------- Option 1: Supabase Postgres ---------- */

// A "pool" keeps a database connection open so we can reuse it.
// max: 1 is enough for us, and kind to Supabase's free plan.
const pool = useDatabase
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
      max: 1,
    })
  : null;

async function dbGetScores(courseId) {
  const result = await pool.query(
    'SELECT hole, player, strokes FROM scores WHERE course_id = $1',
    [courseId]
  );
  return result.rows;
}

async function dbSaveScore(courseId, hole, player, strokes) {
  if (strokes === null) {
    // Empty cell: delete the score.
    await pool.query(
      'DELETE FROM scores WHERE course_id = $1 AND hole = $2 AND player = $3',
      [courseId, hole, player]
    );
  } else {
    // Insert the score, or update it if it is already there ("upsert").
    await pool.query(
      `INSERT INTO scores (course_id, hole, player, strokes)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (course_id, hole, player) DO UPDATE SET strokes = EXCLUDED.strokes`,
      [courseId, hole, player, strokes]
    );
  }
}

/* ---------- Option 2: local JSON file ---------- */
// Each score is one "row": { courseId, hole, player, strokes }.

const LOCAL_FILE = path.join(__dirname, 'data', 'scores.local.json');
const SEED_FILE = path.join(__dirname, 'data', 'seed-scores.json');

// Turn the seed file (Santa Clara scores) into a list of rows.
function seedRows() {
  const seed = JSON.parse(fs.readFileSync(SEED_FILE, 'utf8'));
  const rows = [];
  for (const [player, strokesList] of Object.entries(seed.players)) {
    strokesList.forEach((strokes, index) => {
      rows.push({ courseId: seed.courseId, hole: index + 1, player, strokes });
    });
  }
  return rows;
}

// Read all rows. If the file does not exist yet, start with the seed scores.
function readAll() {
  if (!fs.existsSync(LOCAL_FILE)) {
    writeAll(seedRows());
  }
  return JSON.parse(fs.readFileSync(LOCAL_FILE, 'utf8'));
}

function writeAll(rows) {
  fs.writeFileSync(LOCAL_FILE, JSON.stringify(rows, null, 2));
}

async function fileGetScores(courseId) {
  return readAll()
    .filter((row) => row.courseId === courseId)
    .map(({ hole, player, strokes }) => ({ hole, player, strokes }));
}

async function fileSaveScore(courseId, hole, player, strokes) {
  // Remove any old score for this course + hole + player ...
  const rows = readAll().filter(
    (row) => !(row.courseId === courseId && row.hole === hole && row.player === player)
  );
  // ... and add the new one (unless the cell was cleared).
  if (strokes !== null) {
    rows.push({ courseId, hole, player, strokes });
  }
  writeAll(rows);
}

/* ---------- Pick one ---------- */

module.exports = useDatabase
  ? { getScores: dbGetScores, saveScore: dbSaveScore }
  : { getScores: fileGetScores, saveScore: fileSaveScore };
