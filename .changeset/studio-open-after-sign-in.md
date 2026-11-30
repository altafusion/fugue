---
"@altafusion/fugue-content": patch
---

Open Studio after sign-in again, without bringing back the double-mount.

- `mountNuxtStudioClient()` is now single-flight: concurrent callers share one in-flight attempt, and the mounted check is repeated after `import('nuxt-studio/app')` and right before `appendChild`, so two calls can never append two `<nuxt-studio>` elements.
- `/login` sets a `sessionStorage` flag before the OAuth redirect (and opens the editor directly if the visitor is already signed in).
- A small client plugin reads and clears that flag on `onNuxtReady` only and, if the `studio-session-check` cookie is present, opens the editor once. A plain reload or navigation does not reopen it.
