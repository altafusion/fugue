#!/usr/bin/env bash
# Publish a final "tombstone" version of each OLD package name, so its npm page shows
# "Renamed to <new name>" instead of the old README, then re-apply the deprecation.
#
#   scripts/npm-tombstone.sh [--dry-run]
#
# Run by the owner (npm login + 2FA). Safe to re-run: a name whose latest version is already a tombstone is skipped.
# Why: old names cannot be unpublished (npm refuses packages with 300+ downloads a week), and the page shows the
# README of the latest version. The tombstone is the previous latest version with its patch number bumped.
#
# Requires the new name to have a real release first (the tombstone points people at it).

set -euo pipefail

REGISTRY="https://registry.npmjs.org"
REPO_URL="git+https://github.com/altafusion/fugue.git"

# "old new" pairs.
PAIRS=(
  "@altafusion/fugue-nuxt-ui @altafusion/fugue-ui-base"
  "@altafusion/fugue-simple-auth @altafusion/fugue-access-gate"
  "@altafusion/shell @altafusion/fugue-app-shell"
  "@altafusion/eslint-config @altafusion/eslint-config-preset"
)

dry=()
[[ "${1:-}" == "--dry-run" ]] && dry=(--dry-run)

npm whoami --registry "$REGISTRY" >/dev/null 2>&1 || { echo "Not logged in. Run: npm login --registry $REGISTRY" >&2; exit 1; }

# `npm deprecate` reads the package, edits it and writes the whole thing back. Right after a publish the registry can
# still serve the old copy (without the new version), and writing that back looks like removing the new version, so it
# answers 422. Wait until the registry shows the version before deprecating.
wait_for_version() {
  local spec="$1" i
  for i in 1 2 3 4 5 6 7 8 9 10 11 12; do
    [[ -n "$(view "$spec" version || true)" ]] && return 0
    sleep 10
  done
  return 1
}

deprecate() {
  # Never aborts the loop: report and carry on, a re-run retries it.
  npm deprecate "$1" "Renamed to $2. Install $2 instead." --registry "$REGISTRY" \
    || { echo "FAILED   deprecate $1 (re-run the script to retry)" >&2; failed=1; }
}

failed=0
view() { npm view "$1" "$2" --registry "$REGISTRY" --prefer-online 2>/dev/null; }

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

for pair in "${PAIRS[@]}"; do
  read -r old new <<<"$pair"

  new_latest="$(view "$new" dist-tags.latest || true)"
  if [[ -z "$new_latest" || "$new_latest" == 0.0.0-* ]]; then
    echo "skip     $old: $new has no real release yet" >&2
    continue
  fi

  old_latest="$(view "$old" dist-tags.latest || true)"
  [[ -n "$old_latest" ]] || { echo "skip     $old: cannot read its latest version" >&2; continue; }

  old_desc="$(view "$old" description || true)"
  if [[ "$old_desc" == Renamed\ to* ]]; then
    echo "skip     $old: latest ($old_latest) is already a tombstone; re-applying the deprecation"
    [[ ${#dry[@]} -eq 0 ]] && deprecate "$old" "$new"
    continue
  fi

  # Next patch version after the current latest.
  next="$(node -e 'const [a,b,c]=process.argv[1].split("-")[0].split(".").map(Number);console.log(`${a}.${b}.${c+1}`)' "$old_latest")"
  slug="${old//\//_}"
  dir="$work/$slug"
  mkdir -p "$dir"

  cat >"$dir/package.json" <<JSON
{
  "name": "$old",
  "version": "$next",
  "description": "Renamed to $new. Install $new instead.",
  "keywords": ["deprecated", "renamed"],
  "license": "MIT",
  "homepage": "https://www.npmjs.com/package/$new",
  "repository": { "type": "git", "url": "$REPO_URL" },
  "files": ["README.md"],
  "publishConfig": { "access": "public" }
}
JSON
  cat >"$dir/README.md" <<MD
# $old

**This package was renamed to [\`$new\`](https://www.npmjs.com/package/$new).**

Install the new name instead:

\`\`\`sh
pnpm add $new
\`\`\`

This name is deprecated and receives no further releases. Update your imports and \`extends\` entries to \`$new\`.
Source and history: https://github.com/altafusion/fugue
MD

  echo "publish  $old@$next  (was $old_latest, points to $new@$new_latest)"
  if ! (cd "$dir" && npm publish --access public --registry "$REGISTRY" ${dry[@]+"${dry[@]}"}); then
    echo "FAILED   publish $old@$next (re-run the script to retry)" >&2; failed=1; continue
  fi

  # Re-apply the deprecation so the new version carries the banner as well.
  if [[ ${#dry[@]} -eq 0 ]]; then
    wait_for_version "$old@$next" || echo "note     $old@$next not visible yet after 2 minutes; trying the deprecation anyway" >&2
    deprecate "$old" "$new"
  fi
done

exit $failed
