# @altafusion/eslint-config

## 0.11.0

### Minor Changes

- 2ba81cc: Bump `@antfu/eslint-config` to ^11 (dev and peer). Stylistic plugin 6 changes `style/list-style` (closing paren hugs the last item) and `style/operator-linebreak` (`=` ends the line); consumers may see new autofixable lint errors.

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

No changes in this release.

## 0.3.3

### Patch Changes

- 1cc8b7e: Standalone sites no longer fail on first lint or test run. `fugueContentStudioSection` takes optional `owner` and `repo`
  (defaults unchanged). `@altafusion/eslint-config` now requires its `@antfu/eslint-config` and `eslint` peers instead of
  marking them optional, and `@altafusion/test-kit` depends on `happy-dom` directly.

## 0.3.2

### Patch Changes

- 46f552d: Ship compiled JavaScript and type declarations. The 0.3.x tarballs exposed raw `.ts` entry points, which Node cannot load from `node_modules` (`ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`), so `eslint.config.mjs`, Playwright and Vitest configs that import these packages failed outside the workspace. The source stays TypeScript in the repo; `publishConfig` points the packed manifest at `dist/`.

## 0.3.1

### Patch Changes

- bc79817: Republish through GitHub Actions to verify npm trusted publishing and provenance. No code changes.

## 0.3.0

### Patch Changes

- 91aea5e: Add `repository`, `homepage` and `bugs` fields to the published manifests so npm links to the public repo and release provenance can be verified.

## 0.2.0

### Minor Changes

- 7767e60: Rebrand for the public release. In `@altafusion/shell`, `CODERMAR_BRANDS`, `CODERMAR_BRAND_THEME` and `utils/codermarBrandTheme` become `ALTAFUSION_*` and `utils/altafusionBrandTheme`, and the brand cookie key is now `altafusion:brand`. In `@altafusion/msw`, the `codermarMsw*` exports become `altafusionMsw*`. The site settings schema `$id` is now `https://altafusion.com/schemas/site-settings.json`. Package descriptions and docs no longer reference private sites.

## 0.1.1

No changes in this release.
