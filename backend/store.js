// store.js
// This is the ONLY file that knows where scores are saved.
// The rest of the backend just calls getScores() and saveScore().
//
// Right now scores are saved in a local JSON file (data/scores.local.json).
// Each score is one "row": { courseId, hole, player, strokes }.

const fs = require('fs');
const path = require('path');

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

// Read all rows from the local file. If the file does not exist yet,
// start with the Santa Clara scores from the seed file.
function readAll() {
  if (!fs.existsSync(LOCAL_FILE)) {
    writeAll(seedRows());
  }
  return JSON.parse(fs.readFileSync(LOCAL_FILE, 'utf8'));
}

function writeAll(rows) {
  fs.writeFileSync(LOCAL_FILE, JSON.stringify(rows, null, 2));
}

// Get all scores for one course: [{ hole, player, strokes }, ...]
async function getScores(courseId) {
  return readAll()
    .filter((row) => row.courseId === courseId)
    .map(({ hole, player, strokes }) => ({ hole, player, strokes }));
}

// Save one score. If strokes is null, the score is removed (empty cell).
async function saveScore(courseId, hole, player, strokes) {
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

module.exports = { getScores, saveScore };
