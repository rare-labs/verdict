-- 1 when Turnstile confirmed a real browser, 0 when it could not.
-- Votes cast before Turnstile existed count as verified.
ALTER TABLE votes ADD COLUMN verified INTEGER NOT NULL DEFAULT 1 CHECK (verified IN (0, 1));

DROP INDEX votes_by_option;
CREATE INDEX votes_by_split ON votes (question_id, verified, option_id);
