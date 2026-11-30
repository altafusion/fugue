---
"@altafusion/fugue-content": patch
---

Stop `mountNuxtStudioClient()` from appending a second `<nuxt-studio>` element. The mounted check ran before `await import('nuxt-studio/app')` but not after, so two near-simultaneous callers (for example the Edit button and `studio:document:edit`) could each append one. The check is now repeated right before `appendChild`.
