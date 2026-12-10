# 01: Option to not restore the drawer's open state after a refresh

Status: ready-for-agent
Priority: P3
Blocked by: none
Type: feature
Requested by: the Camila site owner, 2026-12-09

## Problem

`@altafusion/fugue-devtools` (0.9.4) persists the drawer chrome (`enabled`, `open`, `panelPosition`, `innerToggle`) to
localStorage under `<persistNamespace>::<persistKey>`. After one `?qetools` visit the drawer comes back enabled and open on every
refresh, until it is closed or turned off with `?qetools=off`. A site cannot change this: the config
(`runtimeConfig.public.fugueDevtools`) only has `openParams`, `innerToggleParams`, `persistNamespace`, `persistKey` and
`defaultPosition`.

The Camila site wants: admins open the drawer on purpose with `?qetools`, and it does NOT stay open after a refresh. Related:
`applyUrlActivation` re-runs on every route change (`watch(route.fullPath)`), so while `?qetools` stays in the URL each navigation
re-opens a drawer the user just closed.

## Wanted

- A config key in `runtimeConfig.public.fugueDevtools`, for example `persistOpen` (boolean), **default `false`**: when false, the
  persisted `open` is ignored on load, so the drawer starts closed. Keep persisting `enabled` (so the dock and a deliberate
  enable survive) and the panel position, which the owner did not ask to change.
- Decide and document what `enabled` means when `persistOpen` is false: the dock may show, but the drawer stays closed until
  opened. The owner expects "starts closed after refresh", nothing stronger.
- A default of `false` changes behaviour for existing sites; call that out in the changeset (minor bump) and the README.
- Optional, same area: stop re-opening on navigation once the user has closed the drawer while the param is still in the URL.

## Acceptance

- With `persistOpen` unset: open the drawer, refresh, the drawer is closed (dock still there if it was enabled); position kept.
- With `persistOpen: true`: today's behaviour, unchanged.
- `?qetools` still opens it; `?qetools=off` still turns it off.
- Tests in `composables/useDevTools.test.ts` for both settings; README config list and the changeset updated.

## Out of scope

Who can see the drawer. Diagnostics is `access: 'public'` and the drawer itself ignores the access resolver; the owner accepts
"admins who enable qetools" for now. That question (make the whole drawer, or Diagnostics, follow the resolver) is separate.
