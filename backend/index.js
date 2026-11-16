// index.js
// The backend: a small Express server with four routes.
//
//   GET /api/courses              -> list of courses (without holes)
//   GET /api/courses/:id          -> one course with all 18 holes
//   GET /api/courses/:id/scores   -> all strokes for that course
//   PUT /api/courses/:id/scores   -> save the strokes for one player on one hole

// Load secrets (like DATABASE_URL) from the .env file when running locally.
require('dotenv').config({ quiet: true });

const express = require('express');
const courses = require('./data/courses.json');
const store = require('./store');

// The three players. Only these names can be saved.
const PLAYERS = ['Karsten', 'Kasper', 'Kristian'];

const app = express();
app.use(express.json()); // lets us read JSON from the request body

// Small helper: find a course by id, or send a 404 error.
function findCourse(req, res) {
  const course = courses.find((c) => c.id === req.params.id);
  if (!course) {
    res.status(404).json({ error: 'Course not found' });
  }
  return course;
}

// List of courses (only the basics, for the dropdown).
app.get('/api/courses', (req, res) => {
  res.json(courses.map(({ id, name, tee, par }) => ({ id, name, tee, par })));
});

// One course with all its holes.
app.get('/api/courses/:id', (req, res) => {
  const course = findCourse(req, res);
  if (course) res.json(course);
});

// All scores for one course.
// Answer looks like: { players: [...], scores: { Karsten: { "1": 5, "2": 5 }, ... } }
app.get('/api/courses/:id/scores', async (req, res) => {
  const course = findCourse(req, res);
  if (!course) return;
  try {
    const rows = await store.getScores(course.id);
    const scores = {};
    for (const player of PLAYERS) scores[player] = {};
    for (const row of rows) {
      if (scores[row.player]) scores[row.player][row.hole] = row.strokes;
    }
    res.json({ players: PLAYERS, scores });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not load scores' });
  }
});

// Save one score. Body: { "player": "Kasper", "hole": 3, "strokes": 4 }
// Send "strokes": null to clear a cell.
app.put('/api/courses/:id/scores', async (req, res) => {
  const course = findCourse(req, res);
  if (!course) return;

  const { player, hole, strokes } = req.body;

  // Check that the data makes sense before saving it.
  if (!PLAYERS.includes(player)) {
    return res.status(400).json({ error: 'Unknown player' });
  }
  if (!Number.isInteger(hole) || hole < 1 || hole > 18) {
    return res.status(400).json({ error: 'Hole must be 1-18' });
  }
  if (strokes !== null && (!Number.isInteger(strokes) || strokes < 1 || strokes > 20)) {
    return res.status(400).json({ error: 'Strokes must be 1-20 or null' });
  }

  try {
    await store.saveScore(course.id, hole, player, strokes);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not save score' });
  }
});

// When you run "node index.js" on your PC, start a server on port 3001.
// On Vercel the app is NOT started here; Vercel uses api/index.js instead.
if (require.main === module) {
  const port = process.env.PORT || 3001;
  app.listen(port, () => console.log(`Backend running on http://localhost:${port}`));
}

module.exports = app;
