# @altafusion/fugue-simple-auth

## 0.11.0

No changes in this release.

## 0.10.0

No changes in this release.

## 0.9.4

No changes in this release.

## 0.9.3

No changes in this release.

## 0.9.2

### Patch Changes

- 1eea273: Say "Formerly `@altafusion/<old name>`" at the top of each renamed package's README, and add keywords (including the old name), so people who land on or search for the old name find the new one.

## 0.9.1

No changes in this release.

## 0.9.0

No changes in this release.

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

## 0.7.0

No changes in this release.

## 0.6.6

No changes in this release.

## 0.6.5

No changes in this release.

## 0.6.4

No changes in this release.

## 0.6.3

No changes in this release.

## 0.6.2

No changes in this release.

## 0.6.1

No changes in this release.

## 0.6.0

No changes in this release.

## 0.5.0

No changes in this release.

## 0.4.0

No changes in this release.

## 0.3.5

No changes in this release.

## 0.3.4

### Patch Changes

- 153c441: Raise the minimum Nuxt tooling versions: `nuxt` and `@nuxt/kit` to `^4.7.0`, `@nuxt/ui` to `^4.13.1` and `@iconify-json/lucide` to `^1.2.158`.

## 0.3.3

No changes in this release.

## 0.3.2

No changes in this release.

## 0.3.1

No changes in this release.

## 0.3.0

No changes in this release.

## 0.2.0

### Minor Changes

- 7767e60: Rebrand for the public release. In `@altafusion/shell`, `CODERMAR_BRANDS`, `CODERMAR_BRAND_THEME` and `utils/codermarBrandTheme` become `ALTAFUSION_*` and `utils/altafusionBrandTheme`, and the brand cookie key is now `altafusion:brand`. In `@altafusion/msw`, the `codermarMsw*` exports become `altafusionMsw*`. The site settings schema `$id` is now `https://altafusion.com/schemas/site-settings.json`. Package descriptions and docs no longer reference private sites.

## 0.1.1

No changes in this release.
