# @altafusion/shell

## 0.11.0

### Patch Changes

- @altafusion/fugue-ui@0.11.0

## 0.10.0

### Patch Changes

- Updated dependencies [a0de8ef]
  - @altafusion/fugue-ui@0.10.0

## 0.9.4

### Patch Changes

- @altafusion/fugue-ui@0.9.4

## 0.9.3

### Patch Changes

- @altafusion/fugue-ui@0.9.3

## 0.9.2

### Patch Changes

- 1eea273: Say "Formerly `@altafusion/<old name>`" at the top of each renamed package's README, and add keywords (including the old name), so people who land on or search for the old name find the new one.
- @altafusion/fugue-ui@0.9.2

## 0.9.1

### Patch Changes

- 3bea6c3: Type the top-level `fonts` option of `nuxt.config` for every site that extends `fugue-ui-base`. It was only typed inside the monorepo (the shell's own config loaded the declaration), so a site built from published packages got `'fonts' does not exist in type 'NuxtConfigInput'` once it declared its own fonts. The declaration moves from `fugue-app-shell` to `fugue-ui-base` and ships through a `prepare:types` hook.
- @altafusion/fugue-ui@0.9.1

## 0.9.0

### Minor Changes

- 5470fe8: Typography now belongs to the site, not to a layer. **Sites that relied on the shell's Noto fonts must declare them.**
  
  - `fugue-app-shell` no longer declares the Noto Sans, Noto Sans Display and DM Mono families, and `themes/tailwind-shell.css` no longer sets `--font-*`. The runtime brand switcher (`useBrandTheme`, the `brand-theme` plugin, `brand-variants.css`) stays.
  - `fugue-theme` defaults to neutral system fonts. A site sets `--site-font-sans`, `--site-font-heading`, `--site-font-serif` and `--site-font-mono` in its own unlayered `:root`, and declares families in `fonts.families` in its `nuxt.config`. See `templates/fugue-content-site`.
  - Why: layer array config concatenates and cannot be subtracted, so brand fonts in a layer could not be replaced by a site.
  - Package descriptions rewritten to say what each layer adds and extends.
- 95b58c2: The default footer shows the site's version (`v1.2.3`) after the copyright line when the `@altafusion/fugue-devtools` layer is extended (it reads the site's `package.json` at build time). Without that layer nothing is shown. `templates/fugue-content-site` now extends `@altafusion/fugue-devtools`, like the Camila site.

### Patch Changes

- @altafusion/fugue-ui@0.9.0

## 0.8.0

### Minor Changes

- 1f07a24: Rename packages so each name says where it sits in the layering. Update imports and `extends` entries in consuming apps.
  
  - `@altafusion/fugue-nuxt-ui` is now `@altafusion/fugue-ui-base`.
  - `@altafusion/fugue-simple-auth` is now `@altafusion/fugue-access-gate`. It is an access-key gate, not user authentication.
  - `@altafusion/shell` is now `@altafusion/fugue-app-shell`.
  - `@altafusion/eslint-config` is now `@altafusion/eslint-config-preset`.
  - The private `@altafusion/msw` is now `@altafusion/msw-mock-kit`.
  - `packages-consumer/` is now `packages-domain/` (folder only).
  - Clearer descriptions for `nuxt-base`, `fugue-ui`, `fugue-theme`, `fugue-devtools` and `fugue-content`.
  
  The old names are deprecated on npm pointing to the new ones.

### Patch Changes

- @altafusion/fugue-ui@0.8.0

## 0.7.0

### Patch Changes

- @altafusion/fugue-ui@0.7.0

## 0.6.6

### Patch Changes

- @altafusion/fugue-ui@0.6.6

## 0.6.5

### Patch Changes

- @altafusion/fugue-ui@0.6.5

## 0.6.4

### Patch Changes

- @altafusion/fugue-ui@0.6.4

## 0.6.3

### Patch Changes

- @altafusion/fugue-ui@0.6.3

## 0.6.2

### Patch Changes

- Updated dependencies [daa45b0]
  - @altafusion/fugue-ui@0.6.2

## 0.6.1

### Patch Changes

- @altafusion/fugue-ui@0.6.1

## 0.6.0

### Patch Changes

- Updated dependencies [e07bde1]
  - @altafusion/fugue-ui@0.6.0

## 0.5.0

### Patch Changes

- @altafusion/fugue-ui@0.5.0

## 0.4.0

### Patch Changes

- @altafusion/fugue-ui@0.4.0

## 0.3.5

### Patch Changes

- @altafusion/fugue-ui@0.3.5

## 0.3.4

### Patch Changes

- @altafusion/fugue-ui@0.3.4

## 0.3.3

### Patch Changes

- @altafusion/fugue-ui@0.3.3

## 0.3.2

### Patch Changes

- @altafusion/fugue-ui@0.3.2

## 0.3.1

### Patch Changes

- @altafusion/fugue-ui@0.3.1

## 0.3.0

### Patch Changes

- @altafusion/fugue-ui@0.3.0

## 0.2.0

### Minor Changes

- 7767e60: Rebrand for the public release. In `@altafusion/shell`, `CODERMAR_BRANDS`, `CODERMAR_BRAND_THEME` and `utils/codermarBrandTheme` become `ALTAFUSION_*` and `utils/altafusionBrandTheme`, and the brand cookie key is now `altafusion:brand`. In `@altafusion/msw`, the `codermarMsw*` exports become `altafusionMsw*`. The site settings schema `$id` is now `https://altafusion.com/schemas/site-settings.json`. Package descriptions and docs no longer reference private sites.

### Patch Changes

- Updated dependencies [7767e60]
  - @altafusion/fugue-ui@0.2.0

## 0.1.1

### Patch Changes

- cd1a639: Release pipeline check: no code change. Confirms the nine packages still publish after per-package access was set.
- @altafusion/fugue-ui@0.1.1
