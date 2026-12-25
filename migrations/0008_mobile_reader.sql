-- Additive, idempotent; use production build only after approved staging tests.
CREATE TABLE IF NOT EXISTS mobile_reader_codes (
  code_hash char(64) PRIMARY KEY,
  challenge char(64) NOT NULL,
  user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS mobile_reader_codes_expiry ON mobile_reader_codes(expires_at);
CREATE TABLE IF NOT EXISTS mobile_reader_sessions (
  token_hash char(64) PRIMARY KEY,
  user_id bigint NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS mobile_reader_sessions_expiry ON mobile_reader_sessions(expires_at);
CREATE TABLE IF NOT EXISTS mobile_apple_accounts (
  apple_sub text PRIMARY KEY,
  user_id bigint NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE
);
