CREATE TABLE IF NOT EXISTS pin_accounts (
 role TEXT PRIMARY KEY CHECK(role IN ('Anh','Be')),
 salt TEXT NOT NULL, verifier TEXT NOT NULL, generation TEXT NOT NULL,
 attempts INTEGER NOT NULL DEFAULT 0, last_attempt INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS pin_sessions (
 token_hash TEXT PRIMARY KEY, role TEXT NOT NULL CHECK(role IN ('Anh','Be')),
 generation TEXT NOT NULL, expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS pin_sessions_role ON pin_sessions(role);
CREATE INDEX IF NOT EXISTS pin_sessions_expires ON pin_sessions(expires);
