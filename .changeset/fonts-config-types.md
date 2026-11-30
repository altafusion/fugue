---
"@altafusion/fugue-ui-base": patch
"@altafusion/fugue-app-shell": patch
---

Type the top-level `fonts` option of `nuxt.config` for every site that extends `fugue-ui-base`. It was only typed inside the monorepo (the shell's own config loaded the declaration), so a site built from published packages got `'fonts' does not exist in type 'NuxtConfigInput'` once it declared its own fonts. The declaration moves from `fugue-app-shell` to `fugue-ui-base` and ships through a `prepare:types` hook.
