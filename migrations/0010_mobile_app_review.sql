-- Isolated temporary App Review identity: no users, Apple links or Stripe rows.
CREATE TABLE IF NOT EXISTS mobile_review_codes (
  code_hash char(64) PRIMARY KEY,
  challenge char(64) NOT NULL,
  generation char(64) NOT NULL,
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS mobile_review_codes_expiry ON mobile_review_codes(expires_at);
CREATE TABLE IF NOT EXISTS mobile_review_sessions (
  token_hash char(64) PRIMARY KEY,
  generation char(64) NOT NULL,
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS mobile_review_sessions_expiry ON mobile_review_sessions(expires_at);
CREATE TABLE IF NOT EXISTS mobile_review_attempts (
  client_digest char(64) NOT NULL,
  bucket bigint NOT NULL,
  attempts integer NOT NULL,
  expires_at timestamptz NOT NULL,
  PRIMARY KEY(client_digest,bucket)
);
CREATE INDEX IF NOT EXISTS mobile_review_attempts_expiry ON mobile_review_attempts(expires_at);
