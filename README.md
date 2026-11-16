# Golf Scorekort

A tiny web app for three golf friends (Karsten, Kasper, Kristian). Pick one of three
courses (Santa Clara, Alhaurín, Los Arqueros – yellow tee, men) and type your strokes
per hole on your phone. Scores are saved in Supabase Postgres, so everyone sees the
same scorecard. The page shows Out, In, Total and the result compared to par.

`/stableford` shows Stableford points per hole and a leaderboard. Each player's
playing handicap is `index × slope / 113 + (CR − par)`, rounded. The handicap indexes
are in `frontend/src/handicaps.js`, and the maths is in `frontend/src/stableford.js`.

**Live:** https://golf-scorekort.vercel.app
**API:** https://golf-scorekort-api.vercel.app/api/courses

## Folder layout

```
backend/            Express API (plain JavaScript)
  index.js          the four routes
  store.js          where scores are saved (Postgres, or a local JSON file)
  api/index.js      entry point for Vercel
  data/courses.json par, SI and meters for the three courses
  data/source/      the original course files
  sql/              create the table + seed the Santa Clara round
  setup-db.js       runs the SQL files ("npm run setup-db")
frontend/           React + Vite
  src/App.jsx       the page
  src/components/   CourseSelect, ScoreTable
  vercel.json       sends /api/* to the backend
```

## API

| Method | Path | What it does |
|--------|------|--------------|
| GET | `/api/courses` | list of courses |
| GET | `/api/courses/:id` | one course with 18 holes |
| GET | `/api/courses/:id/scores` | all strokes for that course |
| PUT | `/api/courses/:id/scores` | save one score: `{ "player": "Kasper", "hole": 3, "strokes": 4 }` (`null` clears it) |

## Run locally

You need Node.js. Open two terminals.

Backend (port 3001):

```bash
cd backend
npm install
npm start
```

Without a `backend/.env` file, scores are saved in `backend/data/scores.local.json`.
To use Supabase, copy `.env.example` to `.env` and paste the "Transaction pooler"
connection string into `DATABASE_URL`. Run `npm run setup-db` once to create the table.

Frontend (port 5173, calls the backend through Vite's proxy):

```bash
cd frontend
npm install
npm run dev
```

Then open http://localhost:5173.

## Deploy

Two Vercel projects: `golf-scorekort-api` (from `backend/`, with the `DATABASE_URL`
environment variable) and `golf-scorekort` (from `frontend/`). Deploy each with
`vercel deploy --prod` from its folder. Environment variable changes need a redeploy.
