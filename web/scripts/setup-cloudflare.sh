#!/usr/bin/env bash
# One command for the Cloudflare side of both sites (prod "verdict", dev "verdict-dev"):
# sets the two secrets if they're missing, then creates or updates the vote tables.
# Run from web/ after `npx wrangler login`:  pnpm setup:cloudflare
# Safe to rerun: existing secrets are left alone. Changing VOTE_SECRET later would let
# everyone who already voted vote again, so this script never overwrites it.
set -euo pipefail
cd "$(dirname "$0")/.."

# Cloudflare's documented test secret: it pairs with the test site key in src/site-config.ts.
# Replace it on both sites once the real Turnstile widget exists.
TURNSTILE_TEST_SECRET="1x0000000000000000000000000000000AA"

wr() { npx --no-install wrangler "$@" --config wrangler.jsonc; }

for env in prod dev; do
  flags=(--env=)  # top-level config = prod; wrangler warns if no env is named
  [ "$env" = dev ] && flags=(--env dev)
  echo "== $env"
  existing="$(wr secret list "${flags[@]}" 2>/dev/null || true)"
  if grep -q 'VOTE_SECRET' <<<"$existing"; then
    echo "VOTE_SECRET already set"
  else
    node -e 'process.stdout.write(require("node:crypto").randomBytes(32).toString("base64url"))' |
      wr secret put VOTE_SECRET "${flags[@]}"
  fi
  if grep -q 'TURNSTILE_SECRET' <<<"$existing"; then
    echo "TURNSTILE_SECRET already set"
  else
    printf '%s' "$TURNSTILE_TEST_SECRET" | wr secret put TURNSTILE_SECRET "${flags[@]}"
  fi
done

echo "== tables"
pnpm db:migrate:prod
pnpm db:migrate:dev
echo "Done. Vote on the dev site to check."
