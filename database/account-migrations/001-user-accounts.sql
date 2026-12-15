-- Separate regular-user database. Never apply to the catalogue or administrator database.
CREATE TABLE user_account (
 id TEXT PRIMARY KEY NOT NULL CHECK(length(id)=64),
 google_subject TEXT NOT NULL UNIQUE CHECK(length(google_subject) BETWEEN 1 AND 255),
 created_at INTEGER NOT NULL CHECK(created_at>=0)
);
CREATE TABLE user_login_challenge (
 nonce_hash TEXT PRIMARY KEY NOT NULL CHECK(length(nonce_hash)=64),
 binding_hash TEXT NOT NULL CHECK(length(binding_hash)=64),
 expires_at INTEGER NOT NULL CHECK(expires_at>=0),
 claimed_by TEXT UNIQUE CHECK(claimed_by IS NULL OR length(claimed_by)=64)
);
CREATE INDEX user_challenge_expiry ON user_login_challenge(expires_at);
CREATE TABLE user_session (
 session_hash TEXT PRIMARY KEY NOT NULL CHECK(length(session_hash)=64),
 account_id TEXT NOT NULL REFERENCES user_account(id) ON DELETE CASCADE,
 issued_at INTEGER NOT NULL CHECK(issued_at>=0),
 expires_at INTEGER NOT NULL CHECK(expires_at>issued_at)
);
CREATE INDEX user_session_account ON user_session(account_id);
CREATE INDEX user_session_expiry ON user_session(expires_at);
CREATE TABLE user_progress (
 account_id TEXT PRIMARY KEY NOT NULL REFERENCES user_account(id) ON DELETE CASCADE,
 revision INTEGER NOT NULL CHECK(revision BETWEEN 1 AND 2147483647),
 backup TEXT NOT NULL CHECK(length(CAST(backup AS BLOB))<=1000000 AND json_valid(backup)),
 changed_at INTEGER NOT NULL CHECK(changed_at>=0)
);
