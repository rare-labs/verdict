-- One row per reader per question. "voter" is an HMAC of an anonymous
-- browser id, so the table never holds a cookie value, an IP or an account.
CREATE TABLE votes (
  question_id TEXT NOT NULL,
  option_id   TEXT NOT NULL,
  voter       TEXT NOT NULL,
  lang        TEXT NOT NULL CHECK (lang IN ('en', 'fr')),
  created_at  INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (question_id, voter)
) WITHOUT ROWID;

CREATE INDEX votes_by_option ON votes (question_id, option_id);
