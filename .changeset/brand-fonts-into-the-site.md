---
"@altafusion/fugue-app-shell": minor
"@altafusion/fugue-theme": minor
"@altafusion/fugue-content": minor
---

Typography now belongs to the site, not to a layer. **Sites that relied on the shell's Noto fonts must declare them.**

- `fugue-app-shell` no longer declares the Noto Sans, Noto Sans Display and DM Mono families, and `themes/tailwind-shell.css` no longer sets `--font-*`. The runtime brand switcher (`useBrandTheme`, the `brand-theme` plugin, `brand-variants.css`) stays.
- `fugue-theme` defaults to neutral system fonts. A site sets `--site-font-sans`, `--site-font-heading`, `--site-font-serif` and `--site-font-mono` in its own unlayered `:root`, and declares families in `fonts.families` in its `nuxt.config`. See `templates/fugue-content-site`.
- Why: layer array config concatenates and cannot be subtracted, so brand fonts in a layer could not be replaced by a site.
- Package descriptions rewritten to say what each layer adds and extends.
