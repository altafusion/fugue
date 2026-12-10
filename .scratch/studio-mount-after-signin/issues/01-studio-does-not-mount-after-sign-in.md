# 01: Studio does not mount after sign-in

Status: ready-for-agent
Priority: P2
Blocked by: none
Type: bug
Reported by: the Camila site (`camilajalfonso/camilajessica`), 2026-11-29; re-checked against Fugue 0.9.4 on 2026-12-09

## Problem

Since `@altafusion/fugue-content` 0.6.5 removed the `studio-auto-open` plugin (`39dd76f`), nothing mounts `<nuxt-studio>` after
the OAuth return, or on `/login` when the editor is already signed in. Studio only mounts from the Edit Content button, from
`studio:document:edit`, and from `/_studio`. So a signed-in editor does not get Studio's "Edit this page" button until they visit
`/_studio` once.

Reproduced by the site owner in Chrome, including Incognito (flaky: sometimes it shows). Firefox was fine. Deployed site only.

## What is already fixed (do not redo)

- `39dd76f` (0.6.5): removed `studio-auto-open`, which mounted on every load and navigation and could append two editors.
- `2b1ecc7` (0.6.6): `mountNuxtStudioClient()` in `app/utils/studio-mount.ts` re-checks for an existing `<nuxt-studio>` after
  `await import('nuxt-studio/app')`, so two near-simultaneous callers no longer append two elements.

## What is still missing

1. **Mount after sign-in.** A signed-in editor (cookie `studio-session-check`) should get Studio mounted once, without visiting
   `/_studio`. The old plan: `/login` sets a `sessionStorage` flag before redirecting to the provider; on return, a plugin
   sees the flag and the session cookie, clears the flag, and mounts once from `onNuxtReady` (never from `page:finish`).
2. **Single-flight.** `mountNuxtStudioClient()` still has no in-flight guard: the after-import re-check closes the race window
   but a second caller can still pass `isNuxtStudioMounted()` while the first is awaiting `ensureStudioHostReady()`. Share one
   promise so concurrent callers await the same mount.
3. **Flaky in Chrome.** The Chrome-only flake suggests `waitForStudioHost` (8 s, 50 ms polling) racing the nuxt-studio client
   plugin. Find out whether the host is just late or never appears.

## Acceptance

- Sign in with Google on a production build, land back on the site, and Studio's "Edit this page" shows with no `/_studio` visit,
  in Chrome (normal and Incognito), Firefox and WebKit.
- Exactly one `<nuxt-studio>` element after sign-in, after repeated navigation, and after a reload.
- No mount for visitors who are not signed in; no mount on every navigation (the 0.6.5 freeze must not return).
- Unit tests for the single-flight guard and the flag logic; extend the e2e in `e2e/fugue-content-site` (the single-mount spec
  from `566d318`) with a sign-in return case against a preview build (the spec refuses to run against `nuxt dev`, `8a29cb9`).

## Notes for the site

If it fails, console checks: `document.querySelector('nuxt-studio')`, the `studio-session-check` cookie, and
`typeof window.useStudioHost`. After a freeze, clear the browser cache and IndexedDB before retrying. Once released, the site
bumps `@altafusion/fugue-content` and tests on a Netlify deploy after Publish deploy (publishing is manual there).
