-- seed-santa-clara.sql
-- The round we already played at Santa Clara (Karsten 87, Kasper 80, Kristian 94).
-- "ON CONFLICT DO NOTHING" means running this file twice does no harm,
-- and it never overwrites a score that was changed in the app.
INSERT INTO scores (course_id, hole, player, strokes) VALUES
  ('santa-clara', 1, 'Karsten', 5), ('santa-clara', 1, 'Kasper', 4), ('santa-clara', 1, 'Kristian', 6),
  ('santa-clara', 2, 'Karsten', 5), ('santa-clara', 2, 'Kasper', 5), ('santa-clara', 2, 'Kristian', 5),
  ('santa-clara', 3, 'Karsten', 4), ('santa-clara', 3, 'Kasper', 3), ('santa-clara', 3, 'Kristian', 5),
  ('santa-clara', 4, 'Karsten', 5), ('santa-clara', 4, 'Kasper', 4), ('santa-clara', 4, 'Kristian', 5),
  ('santa-clara', 5, 'Karsten', 4), ('santa-clara', 5, 'Kasper', 5), ('santa-clara', 5, 'Kristian', 7),
  ('santa-clara', 6, 'Karsten', 4), ('santa-clara', 6, 'Kasper', 3), ('santa-clara', 6, 'Kristian', 4),
  ('santa-clara', 7, 'Karsten', 6), ('santa-clara', 7, 'Kasper', 5), ('santa-clara', 7, 'Kristian', 6),
  ('santa-clara', 8, 'Karsten', 9), ('santa-clara', 8, 'Kasper', 7), ('santa-clara', 8, 'Kristian', 7),
  ('santa-clara', 9, 'Karsten', 4), ('santa-clara', 9, 'Kasper', 3), ('santa-clara', 9, 'Kristian', 4),
  ('santa-clara', 10, 'Karsten', 5), ('santa-clara', 10, 'Kasper', 5), ('santa-clara', 10, 'Kristian', 5),
  ('santa-clara', 11, 'Karsten', 5), ('santa-clara', 11, 'Kasper', 4), ('santa-clara', 11, 'Kristian', 4),
  ('santa-clara', 12, 'Karsten', 5), ('santa-clara', 12, 'Kasper', 5), ('santa-clara', 12, 'Kristian', 5),
  ('santa-clara', 13, 'Karsten', 3), ('santa-clara', 13, 'Kasper', 3), ('santa-clara', 13, 'Kristian', 4),
  ('santa-clara', 14, 'Karsten', 5), ('santa-clara', 14, 'Kasper', 4), ('santa-clara', 14, 'Kristian', 8),
  ('santa-clara', 15, 'Karsten', 4), ('santa-clara', 15, 'Kasper', 5), ('santa-clara', 15, 'Kristian', 3),
  ('santa-clara', 16, 'Karsten', 5), ('santa-clara', 16, 'Kasper', 6), ('santa-clara', 16, 'Kristian', 5),
  ('santa-clara', 17, 'Karsten', 4), ('santa-clara', 17, 'Kasper', 4), ('santa-clara', 17, 'Kristian', 6),
  ('santa-clara', 18, 'Karsten', 5), ('santa-clara', 18, 'Kasper', 5), ('santa-clara', 18, 'Kristian', 5)
ON CONFLICT DO NOTHING;
