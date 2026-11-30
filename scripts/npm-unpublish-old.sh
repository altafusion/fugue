#!/usr/bin/env bash
# Unpublish the OLD package names after the rename. IRREVERSIBLE: run only when nothing uses them any more
# (Camila, templates, the separate content-site template repo, old lockfiles and CI).
#
#   scripts/npm-unpublish-old.sh check             show downloads and the replacement for each old name (read-only)
#   scripts/npm-unpublish-old.sh unpublish [--dry-run]   unpublish each old name, asking you to type its name first
#
# npm only allows unpublishing a package that is more than 72 hours old when ALL of these hold:
# no other public package depends on it, it had fewer than 300 downloads in the last week, and it has a
# single owner. If npm refuses, the only route left is npm support. Verify the current policy at
# https://docs.npmjs.com/policies/unpublish before relying on this.
#
# A published version can never be reused, even after an unpublish. Deprecation (scripts/npm-bootstrap.sh
# deprecate) is the safe, reversible alternative and is already done.

set -euo pipefail

REGISTRY="https://registry.npmjs.org"
MAX_WEEKLY_DOWNLOADS=300

# "old new" pairs. The new name must have a real release before its old name can go.
OLD_TO_NEW=(
  "@altafusion/fugue-nuxt-ui @altafusion/fugue-ui-base"
  "@altafusion/fugue-simple-auth @altafusion/fugue-access-gate"
  "@altafusion/shell @altafusion/fugue-app-shell"
  "@altafusion/eslint-config @altafusion/eslint-config-preset"
)

# Prints the output and exits non-zero on any failure, so an outage is never read as "0 downloads".
weekly_downloads() {
  local encoded="${1//\//%2F}"
  local out
  out="$(curl -fsS "https://api.npmjs.org/downloads/point/last-week/$encoded")" || return 1
  node -p "JSON.parse(process.argv[1]).downloads" "$out"
}

real_release() {
  local v
  v="$(npm view "$1" dist-tags.latest --registry "$REGISTRY" --prefer-online 2>/dev/null)" || return 1
  [[ -n "$v" && "$v" != 0.0.0-* ]] && echo "$v"
}

cmd_check() {
  for pair in "${OLD_TO_NEW[@]}"; do
    read -r old new <<<"$pair"
    local dl latest
    dl="$(weekly_downloads "$old" 2>/dev/null)" || dl="unknown"
    latest="$(real_release "$new" || echo "NO REAL RELEASE")"
    printf '%-40s downloads/week: %-8s replacement: %s @ %s\n' "$old" "$dl" "$new" "$latest"
  done
  echo
  echo "Limit for unpublish: under $MAX_WEEKLY_DOWNLOADS downloads/week. CI installs and your own installs count."
  echo "Dependents cannot be listed from the CLI; check each package page on npmjs.com ('Dependents' tab)."
}

cmd_unpublish() {
  local dry=""
  [[ "${1:-}" == "--dry-run" ]] && dry="yes"
  npm whoami --registry "$REGISTRY" >/dev/null 2>&1 || { echo "Not logged in. Run: npm login --registry $REGISTRY" >&2; exit 1; }

  for pair in "${OLD_TO_NEW[@]}"; do
    read -r old new <<<"$pair"

    real_release "$new" >/dev/null || { echo "skip     $old: $new has no real release yet" >&2; continue; }

    local dl
    dl="$(weekly_downloads "$old")" || { echo "skip     $old: could not read download counts" >&2; continue; }
    if (( dl >= MAX_WEEKLY_DOWNLOADS )); then
      echo "skip     $old: $dl downloads last week (npm requires under $MAX_WEEKLY_DOWNLOADS)" >&2
      continue
    fi

    echo
    echo "About to UNPUBLISH ALL VERSIONS of $old ($dl downloads last week)."
    echo "Anything still depending on it will fail to install. This cannot be undone."
    if [[ -n "$dry" ]]; then echo "dry-run  would unpublish $old"; continue; fi

    read -r -p "Type the package name to confirm, or press enter to skip: " answer
    if [[ "$answer" != "$old" ]]; then echo "skip     $old"; continue; fi

    # npm asks for 2FA. If it refuses (dependents, downloads, age), the message says why.
    npm unpublish "$old" --force --registry "$REGISTRY" || echo "npm refused $old; see the message above" >&2
  done
}

case "${1:-}" in
  check) cmd_check ;;
  unpublish) shift; cmd_unpublish "$@" ;;
  *) sed -n '2,14p' "$0" | sed 's/^# \{0,1\}//'; exit 1 ;;
esac
