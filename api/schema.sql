CREATE TABLE IF NOT EXISTS supplier_evaluation_results (
  session_id TEXT NOT NULL,
  group_id INTEGER NOT NULL CHECK (group_id BETWEEN 1 AND 4),
  payload TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (session_id, group_id)
);
