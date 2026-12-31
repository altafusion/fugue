# @altafusion/fugue-nuxt-ui

## 0.11.0

### Patch Changes

- Updated dependencies [2ba81cc]
  - @altafusion/eslint-config-preset@0.11.0
  - @altafusion/nuxt-base@0.11.0

## 0.10.0

### Patch Changes

- @altafusion/eslint-config-preset@0.10.0
  - @altafusion/nuxt-base@0.10.0

## 0.9.4

### Patch Changes

- cb9c9d4: Set `fonts.devtools: false`, so the `@nuxt/fonts` devtools tab no longer loads `devframe`. Sites that pin h3 1.x (as `@nuxt/content` requires) crashed `nuxt dev` with "does not provide an export named 'H3'", and the `devframe>h3` pnpm override from 0.9.3 never reached consumers. Sites need no override. They can set `fonts.devtools: true` to get the tab back, together with an h3 2.x resolution for `devframe`.
- @altafusion/eslint-config-preset@0.9.4
  - @altafusion/nuxt-base@0.9.4

## 0.9.3

### Patch Changes

- 1b233c7: Turn `@nuxt/fonts` back on (`ui.fonts: true`), so a site's `fonts.families` emit `@font-face` again. Without it sites silently fell back to the system font. Also fixes the `H3` export dev crash by resolving `devframe` against h3 2.x.
- @altafusion/eslint-config-preset@0.9.3
  - @altafusion/nuxt-base@0.9.3

## 0.9.2

### Patch Changes

- 1eea273: Say "Formerly `@altafusion/<old name>`" at the top of each renamed package's README, and add keywords (including the old name), so people who land on or search for the old name find the new one.
- Updated dependencies [1eea273]
  - @altafusion/eslint-config-preset@0.9.2
  - @altafusion/nuxt-base@0.9.2

## 0.9.1

### Patch Changes

- 3bea6c3: Type the top-level `fonts` option of `nuxt.config` for every site that extends `fugue-ui-base`. It was only typed inside the monorepo (the shell's own config loaded the declaration), so a site built from published packages got `'fonts' does not exist in type 'NuxtConfigInput'` once it declared its own fonts. The declaration moves from `fugue-app-shell` to `fugue-ui-base` and ships through a `prepare:types` hook.
- @altafusion/eslint-config-preset@0.9.1
  - @altafusion/nuxt-base@0.9.1

## 0.9.0

### Patch Changes

- @altafusion/eslint-config-preset@0.9.0
  - @altafusion/nuxt-base@0.9.0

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

- Updated dependencies [1f07a24]
  - @altafusion/eslint-config-preset@0.8.0
  - @altafusion/nuxt-base@0.8.0

## 0.7.0

### Patch Changes

- @altafusion/eslint-config@0.7.0
  - @altafusion/nuxt-base@0.7.0

## 0.6.6

### Patch Changes

- @altafusion/eslint-config@0.6.6
  - @altafusion/nuxt-base@0.6.6

## 0.6.5

### Patch Changes

- @altafusion/eslint-config@0.6.5
  - @altafusion/nuxt-base@0.6.5

## 0.6.4

### Patch Changes

- @altafusion/eslint-config@0.6.4
  - @altafusion/nuxt-base@0.6.4

## 0.6.3

### Patch Changes

- @altafusion/eslint-config@0.6.3
  - @altafusion/nuxt-base@0.6.3

## 0.6.2

### Patch Changes

- @altafusion/eslint-config@0.6.2
  - @altafusion/nuxt-base@0.6.2

## 0.6.1

### Patch Changes

- @altafusion/eslint-config@0.6.1
  - @altafusion/nuxt-base@0.6.1

## 0.6.0

### Patch Changes

- @altafusion/eslint-config@0.6.0
  - @altafusion/nuxt-base@0.6.0

## 0.5.0

### Patch Changes

- @altafusion/eslint-config@0.5.0
  - @altafusion/nuxt-base@0.5.0

## 0.4.0

### Patch Changes

- Updated dependencies [a5133f5]
  - @altafusion/nuxt-base@0.4.0
  - @altafusion/eslint-config@0.4.0

## 0.3.5

### Patch Changes

- @altafusion/eslint-config@0.3.5
  - @altafusion/nuxt-base@0.3.5

## 0.3.4

### Patch Changes

- 153c441: Raise the minimum Nuxt tooling versions: `nuxt` and `@nuxt/kit` to `^4.7.0`, `@nuxt/ui` to `^4.13.1` and `@iconify-json/lucide` to `^1.2.158`.
- Updated dependencies [153c441]
  - @altafusion/nuxt-base@0.3.4
  - @altafusion/eslint-config@0.3.4

## 0.3.3

### Patch Changes

- Updated dependencies [1cc8b7e]
  - @altafusion/eslint-config@0.3.3
  - @altafusion/nuxt-base@0.3.3

## 0.3.2

### Patch Changes

- Updated dependencies [46f552d]
  - @altafusion/eslint-config@0.3.2
  - @altafusion/nuxt-base@0.3.2

## 0.3.1

### Patch Changes

- Updated dependencies [bc79817]
  - @altafusion/eslint-config@0.3.1
  - @altafusion/nuxt-base@0.3.1

## 0.3.0

### Patch Changes

- Updated dependencies [da3fca4]
- Updated dependencies [91aea5e]
  - @altafusion/nuxt-base@0.3.0
  - @altafusion/eslint-config@0.3.0

## 0.2.0

### Minor Changes

- 7767e60: Rebrand for the public release. In `@altafusion/shell`, `CODERMAR_BRANDS`, `CODERMAR_BRAND_THEME` and `utils/codermarBrandTheme` become `ALTAFUSION_*` and `utils/altafusionBrandTheme`, and the brand cookie key is now `altafusion:brand`. In `@altafusion/msw`, the `codermarMsw*` exports become `altafusionMsw*`. The site settings schema `$id` is now `https://altafusion.com/schemas/site-settings.json`. Package descriptions and docs no longer reference private sites.

### Patch Changes

- Updated dependencies [7767e60]
  - @altafusion/eslint-config@0.2.0
  - @altafusion/nuxt-base@0.2.0

## 0.1.1

### Patch Changes

- @altafusion/eslint-config@0.1.1
  - @altafusion/nuxt-base@0.1.1
