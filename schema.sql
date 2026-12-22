-- Nuclear Family Backend Schema
-- Version: v6.2-step2-christmas

CREATE TABLE IF NOT EXISTS races (
    race_id TEXT PRIMARY KEY,
    scraped_at TEXT NOT NULL,
    received_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS race_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    race_id TEXT NOT NULL,
    position INTEGER NOT NULL,
    driver_name TEXT NOT NULL,
    race_time TEXT,
    points INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (race_id) REFERENCES races(race_id)
);

CREATE INDEX IF NOT EXISTS idx_race_results_race_id
ON race_results (race_id);

CREATE INDEX IF NOT EXISTS idx_race_results_driver_name
ON race_results (driver_name);

-- Migration 0002: shared Christmas 2026 tournament.
-- Additive only: does not alter or delete regular league tables.
CREATE TABLE IF NOT EXISTS christmas_2026_races (
    race_id TEXT PRIMARY KEY,
    url TEXT NOT NULL DEFAULT '',
    track TEXT NOT NULL DEFAULT '',
    laps INTEGER NOT NULL,
    captured_at TEXT NOT NULL,
    winner TEXT NOT NULL DEFAULT '',
    fastest_lap REAL NOT NULL,
    received_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS christmas_2026_results (
    race_id TEXT NOT NULL,
    driver_key TEXT NOT NULL,
    driver_id TEXT,
    driver_name TEXT NOT NULL,
    position INTEGER NOT NULL,
    total_time REAL NOT NULL,
    best_lap REAL NOT NULL,
    racing_skill REAL,
    PRIMARY KEY (race_id, driver_key),
    FOREIGN KEY (race_id) REFERENCES christmas_2026_races(race_id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_christmas_2026_results_race
ON christmas_2026_results (race_id, position);
CREATE INDEX IF NOT EXISTS idx_christmas_2026_results_driver
ON christmas_2026_results (driver_id);
