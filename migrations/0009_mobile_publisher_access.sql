-- Singleton complimentary publisher grant. Separate from Stripe subscriptions.
-- Additive only; no modification to existing users, sessions or billing records.
CREATE TABLE IF NOT EXISTS mobile_publisher_access (
  grant_key text PRIMARY KEY CHECK (grant_key = 'publisher'),
  user_id bigint NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  email_digest char(64) NOT NULL CHECK (email_digest ~ '^[a-f0-9]{64}$'),
  granted_at timestamptz NOT NULL DEFAULT now()
);
