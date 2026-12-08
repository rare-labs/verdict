# Notes for Claude sessions

- The site is in `web/`. Before pushing: `pnpm lint`, `pnpm build` and `pnpm test` there.
- Commits must show as Verified on GitHub. Commit as Charles-Auguste Marois <charles.marois.quebec@gmail.com>, signed with the GPG key whose public half is on his GitHub account (the key must list that address, or GitHub reports `bad_email`). If this session has no signing key, say so instead of pushing unsigned commits.
- Open one PR per change from `main`. The repo uses squash merges, so `main` only gets commits GitHub signs itself.
- Content and interface text exist in French and English. New strings go in `web/src/i18n/ui.ts` in both languages.
