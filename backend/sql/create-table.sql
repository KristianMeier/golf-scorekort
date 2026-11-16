-- create-table.sql
-- One row per player per hole per course.
-- The primary key makes sure there is only ONE score for each
-- (course, hole, player) combination.
CREATE TABLE IF NOT EXISTS scores (
  course_id TEXT    NOT NULL,
  hole      INTEGER NOT NULL CHECK (hole BETWEEN 1 AND 18),
  player    TEXT    NOT NULL,
  strokes   INTEGER NOT NULL CHECK (strokes BETWEEN 1 AND 20),
  PRIMARY KEY (course_id, hole, player)
);

-- Supabase exposes tables in the "public" schema through its own web API.
-- We only talk to the table from our backend, so we switch on Row Level
-- Security with no rules: the Supabase web API then cannot read or write it.
ALTER TABLE scores ENABLE ROW LEVEL SECURITY;
