---
"@altafusion/fugue-content": minor
---

Add `qeTools.siteReset` and a Site Reset section in the dev tools drawer, to start fresh when stale browser state is suspected.

- `await qeTools.siteReset.run()` signs out of Studio on the server (`DELETE /__nuxt_studio/auth/session`, the only way to clear the HttpOnly session cookie), then clears this origin's cookies, local and session storage, IndexedDB, Cache Storage and service workers, and prints a per-step result. `{ reload: true }` reloads when done.
- A database Studio still holds open is reported as such instead of hanging; close the Studio panel, reload and run it again.
- New export: `@altafusion/fugue-content/qe-tools/site-reset`.
