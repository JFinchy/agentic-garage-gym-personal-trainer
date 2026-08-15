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

CREATE TABLE IF NOT EXISTS UserProfile (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  equipment_json TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS Programs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  focus_summary TEXT,
  duration_weeks INTEGER,
  days_per_week INTEGER,
  start_date TEXT,
  status TEXT CHECK(status IN ('draft','active','completed')) DEFAULT 'draft',
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS ProgramDays (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  program_id INTEGER REFERENCES Programs(id),
  week_number INTEGER,
  day_number INTEGER,
  scheduled_date TEXT,
  focus TEXT,
  status TEXT CHECK(status IN ('planned','completed','skipped')) DEFAULT 'planned',
  session_id INTEGER REFERENCES Sessions(id)
);
