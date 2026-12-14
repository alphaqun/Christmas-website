-- One row per browser/device ID (approximate unique visitors; no names or IP addresses stored).
CREATE TABLE IF NOT EXISTS visitors (
  visitor_id TEXT PRIMARY KEY NOT NULL,
  first_seen_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Anonymous Christmas wishes. The submission order is the AUTOINCREMENT id.
CREATE TABLE IF NOT EXISTS wishes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  message TEXT NOT NULL CHECK (length(message) BETWEEN 1 AND 500),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_wishes_id_desc ON wishes(id DESC);
