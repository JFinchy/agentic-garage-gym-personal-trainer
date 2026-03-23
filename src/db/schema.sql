CREATE TABLE IF NOT EXISTS Sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT DEFAULT (datetime('now')),
  focus TEXT,
  total_time INTEGER
);

CREATE TABLE IF NOT EXISTS Sets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER,
  exercise_name TEXT,
  target_reps INTEGER,
  actual_reps INTEGER,
  weight REAL,
  rpe INTEGER,
  muscle_group TEXT,
  notes TEXT,
  FOREIGN KEY (session_id) REFERENCES Sessions(id)
);
