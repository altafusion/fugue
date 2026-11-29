---
"@altafusion/fugue-content": patch
---

Remove the `studio-auto-open` plugin so Studio is no longer mounted automatically on every page load and navigation.

- The plugin called `openFugueContentStudioEditorPanel` from `onNuxtReady` and again from every `page:finish`. Both can run before the first `nuxt-studio` element exists, so two concurrent calls could each append a `<nuxt-studio>` element and leave two editors on one Studio host.
- Studio still opens from the Edit Content button and from `studio:document:edit`, which keep using `openFugueContentStudioEditorPanel`.
- A signed-in editor now opens the editor on demand after a reload instead of getting it restored automatically.
