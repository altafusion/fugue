# @altafusion/fugue-theme

## 0.11.0

### Patch Changes

- @altafusion/fugue-ui-base@0.11.0
  - @altafusion/nuxt-base@0.11.0

## 0.10.0

### Patch Changes

- @altafusion/fugue-ui-base@0.10.0
  - @altafusion/nuxt-base@0.10.0

## 0.9.4

### Patch Changes

- Updated dependencies [cb9c9d4]
  - @altafusion/fugue-ui-base@0.9.4
  - @altafusion/nuxt-base@0.9.4

## 0.9.3

### Patch Changes

- Updated dependencies [1b233c7]
  - @altafusion/fugue-ui-base@0.9.3
  - @altafusion/nuxt-base@0.9.3

## 0.9.2

### Patch Changes

- Updated dependencies [1eea273]
  - @altafusion/fugue-ui-base@0.9.2
  - @altafusion/nuxt-base@0.9.2

## 0.9.1

### Patch Changes

- Updated dependencies [3bea6c3]
  - @altafusion/fugue-ui-base@0.9.1
  - @altafusion/nuxt-base@0.9.1

## 0.9.0

### Minor Changes

- 5470fe8: Typography now belongs to the site, not to a layer. **Sites that relied on the shell's Noto fonts must declare them.**
  
  - `fugue-app-shell` no longer declares the Noto Sans, Noto Sans Display and DM Mono families, and `themes/tailwind-shell.css` no longer sets `--font-*`. The runtime brand switcher (`useBrandTheme`, the `brand-theme` plugin, `brand-variants.css`) stays.
  - `fugue-theme` defaults to neutral system fonts. A site sets `--site-font-sans`, `--site-font-heading`, `--site-font-serif` and `--site-font-mono` in its own unlayered `:root`, and declares families in `fonts.families` in its `nuxt.config`. See `templates/fugue-content-site`.
  - Why: layer array config concatenates and cannot be subtracted, so brand fonts in a layer could not be replaced by a site.
  - Package descriptions rewritten to say what each layer adds and extends.

### Patch Changes

- @altafusion/fugue-ui-base@0.9.0
  - @altafusion/nuxt-base@0.9.0

## 0.8.0

### Patch Changes

- Updated dependencies [1f07a24]
  - @altafusion/fugue-ui-base@0.8.0
  - @altafusion/nuxt-base@0.8.0

## 0.7.0

### Patch Changes

- @altafusion/fugue-nuxt-ui@0.7.0
  - @altafusion/nuxt-base@0.7.0

## 0.6.6

### Patch Changes

- @altafusion/fugue-nuxt-ui@0.6.6
  - @altafusion/nuxt-base@0.6.6

## 0.6.5

### Patch Changes

- @altafusion/fugue-nuxt-ui@0.6.5
  - @altafusion/nuxt-base@0.6.5

## 0.6.4

### Patch Changes

- @altafusion/fugue-nuxt-ui@0.6.4
  - @altafusion/nuxt-base@0.6.4

## 0.6.3

### Patch Changes

- @altafusion/fugue-nuxt-ui@0.6.3
  - @altafusion/nuxt-base@0.6.3

## 0.6.2

### Patch Changes

- @altafusion/fugue-nuxt-ui@0.6.2
  - @altafusion/nuxt-base@0.6.2

## 0.6.1

### Patch Changes

- @altafusion/fugue-nuxt-ui@0.6.1
  - @altafusion/nuxt-base@0.6.1

## 0.6.0

### Patch Changes

- @altafusion/fugue-nuxt-ui@0.6.0
  - @altafusion/nuxt-base@0.6.0

## 0.5.0

### Patch Changes

- @altafusion/fugue-nuxt-ui@0.5.0
  - @altafusion/nuxt-base@0.5.0

## 0.4.0

### Patch Changes

- Updated dependencies [a5133f5]
  - @altafusion/nuxt-base@0.4.0
  - @altafusion/fugue-nuxt-ui@0.4.0

## 0.3.5

### Patch Changes

- @altafusion/fugue-nuxt-ui@0.3.5
  - @altafusion/nuxt-base@0.3.5

## 0.3.4

### Patch Changes

- 153c441: Raise the minimum Nuxt tooling versions: `nuxt` and `@nuxt/kit` to `^4.7.0`, `@nuxt/ui` to `^4.13.1` and `@iconify-json/lucide` to `^1.2.158`.
- Updated dependencies [153c441]
  - @altafusion/nuxt-base@0.3.4
  - @altafusion/fugue-nuxt-ui@0.3.4

## 0.3.3

### Patch Changes

- @altafusion/fugue-nuxt-ui@0.3.3
  - @altafusion/nuxt-base@0.3.3

## 0.3.2

### Patch Changes

- @altafusion/fugue-nuxt-ui@0.3.2
  - @altafusion/nuxt-base@0.3.2

## 0.3.1

### Patch Changes

- @altafusion/fugue-nuxt-ui@0.3.1
  - @altafusion/nuxt-base@0.3.1

## 0.3.0

### Minor Changes

- da3fca4: Rename the light/dark state key to `fugue:theme`, and drop the one-time localStorage migration from legacy workflow and recipe keys in `@altafusion/fugue-workflow`. Code that reads the previous key directly must use `useState('fugue:theme')`.

### Patch Changes

- Updated dependencies [da3fca4]
  - @altafusion/nuxt-base@0.3.0
  - @altafusion/fugue-nuxt-ui@0.3.0

## 0.2.0

### Minor Changes

- 7767e60: Rebrand for the public release. In `@altafusion/shell`, `CODERMAR_BRANDS`, `CODERMAR_BRAND_THEME` and `utils/codermarBrandTheme` become `ALTAFUSION_*` and `utils/altafusionBrandTheme`, and the brand cookie key is now `altafusion:brand`. In `@altafusion/msw`, the `codermarMsw*` exports become `altafusionMsw*`. The site settings schema `$id` is now `https://altafusion.com/schemas/site-settings.json`. Package descriptions and docs no longer reference private sites.

### Patch Changes

- Updated dependencies [7767e60]
  - @altafusion/fugue-nuxt-ui@0.2.0
  - @altafusion/nuxt-base@0.2.0

## 0.1.1

### Patch Changes

- @altafusion/fugue-nuxt-ui@0.1.1
  - @altafusion/nuxt-base@0.1.1
