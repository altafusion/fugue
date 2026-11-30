#!/usr/bin/env bash
# Bootstrap new @altafusion package names on npm so the release workflow can publish them.
#
# A name must exist on npm before trusted publishing can be configured, so each new name
# needs a hand-published placeholder first. Run by the owner (npm login + browser 2FA).
#
#   scripts/npm-bootstrap.sh placeholders [--dry-run]   publish a placeholder for each new name that does not exist yet
#   scripts/npm-bootstrap.sh trust                      set the GitHub trusted publisher on each new name
#   scripts/npm-bootstrap.sh deprecate                  deprecate the old names (run AFTER the release publishes the new ones)
#   scripts/npm-bootstrap.sh status                     show which new names exist on npm
#
# Order: placeholders -> trust -> merge the release PR -> deprecate.
# Edit the lists below for the next batch of renames.

set -euo pipefail

REGISTRY="https://registry.npmjs.org"
REPO="altafusion/fugue"
WORKFLOW="release.yml"
PLACEHOLDER_VERSION="0.0.0-bootstrap"
PLACEHOLDER_TAG="bootstrap"

# New public names. Private packages (e.g. msw-mock-kit) never go to npm.
NEW_NAMES=(
  "@altafusion/fugue-ui-base"
  "@altafusion/fugue-access-gate"
  "@altafusion/fugue-app-shell"
  "@altafusion/eslint-config-preset"
)

# "old new" pairs for deprecation.
DEPRECATIONS=(
  "@altafusion/fugue-nuxt-ui @altafusion/fugue-ui-base"
  "@altafusion/fugue-simple-auth @altafusion/fugue-access-gate"
  "@altafusion/shell @altafusion/fugue-app-shell"
  "@altafusion/eslint-config @altafusion/eslint-config-preset"
)

# Always the public registry: the owner's default registry is an internal mirror.
# --prefer-online: dist-tags can lag a minute or two after a publish.
# Returns 0 if the name exists, 1 only on a real 404. Any other failure (network, 403, auth) aborts,
# so an outage is never mistaken for "name is free".
exists() {
  local out
  if out="$(npm view "$1" name --registry "$REGISTRY" --prefer-online 2>&1)"; then return 0; fi
  if grep -q "E404" <<<"$out"; then return 1; fi
  echo "Cannot tell whether $1 exists (not a 404):" >&2
  echo "$out" | head -3 >&2
  exit 2
}

cmd_status() {
  for name in "${NEW_NAMES[@]}"; do
    if exists "$name"; then echo "exists   $name"; else echo "missing  $name"; fi
  done
}

cmd_placeholders() {
  local dry=()
  [[ "${1:-}" == "--dry-run" ]] && dry=(--dry-run)
  npm whoami --registry "$REGISTRY" >/dev/null 2>&1 || { echo "Not logged in. Run: npm login --registry $REGISTRY" >&2; exit 1; }

  local work
  work="$(mktemp -d)"
  trap 'rm -rf "$work"' EXIT

  for name in "${NEW_NAMES[@]}"; do
    if exists "$name"; then echo "skip     $name (already on npm)"; continue; fi
    local dir="$work/${name//\//_}"
    mkdir -p "$dir"
    cat >"$dir/package.json" <<JSON
{
  "name": "$name",
  "version": "$PLACEHOLDER_VERSION",
  "description": "Placeholder to reserve the name; the real package is published by the release workflow.",
  "license": "MIT",
  "repository": { "type": "git", "url": "git+https://github.com/$REPO.git" }
}
JSON
    echo "publish  $name@$PLACEHOLDER_VERSION"
    (cd "$dir" && npm publish --access public --tag "$PLACEHOLDER_TAG" --registry "$REGISTRY" ${dry[@]+"${dry[@]}"})
  done
}

cmd_trust() {
  for name in "${NEW_NAMES[@]}"; do
    exists "$name" || { echo "missing  $name (run placeholders first)" >&2; exit 1; }
    echo "trust    $name"
    # Asks for browser 2FA each time.
    npm trust github "$name" --repo "$REPO" --file "$WORKFLOW" --allow-publish --registry "$REGISTRY"
  done
}

cmd_deprecate() {
  for pair in "${DEPRECATIONS[@]}"; do
    read -r old new <<<"$pair"
    # Refuse until the new name has a real release, so nobody is pointed at a placeholder.
    latest="$(npm view "$new" dist-tags.latest --registry "$REGISTRY" --prefer-online 2>/dev/null || true)"
    if [[ -z "$latest" || "$latest" == "$PLACEHOLDER_VERSION" ]]; then
      echo "skip     $old: $new has no real release yet" >&2
      continue
    fi
    echo "deprecate $old -> $new@$latest"
    npm deprecate "$old" "Renamed to $new. Install $new instead." --registry "$REGISTRY"
  done
}

case "${1:-}" in
  status) cmd_status ;;
  placeholders) shift; cmd_placeholders "$@" ;;
  trust) cmd_trust ;;
  deprecate) cmd_deprecate ;;
  *) sed -n '2,13p' "$0" | sed 's/^# \{0,1\}//'; exit 1 ;;
esac
