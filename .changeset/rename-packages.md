---
"@altafusion/fugue-ui-base": minor
"@altafusion/fugue-access-gate": minor
"@altafusion/fugue-app-shell": minor
"@altafusion/eslint-config-preset": minor
"@altafusion/fugue-content": minor
---

Rename packages so each name says where it sits in the layering. Update imports and `extends` entries in consuming apps.

- `@altafusion/fugue-nuxt-ui` is now `@altafusion/fugue-ui-base`.
- `@altafusion/fugue-simple-auth` is now `@altafusion/fugue-access-gate`. It is an access-key gate, not user authentication.
- `@altafusion/shell` is now `@altafusion/fugue-app-shell`.
- `@altafusion/eslint-config` is now `@altafusion/eslint-config-preset`.
- The private `@altafusion/msw` is now `@altafusion/msw-mock-kit`.
- `packages-consumer/` is now `packages-domain/` (folder only).
- Clearer descriptions for `nuxt-base`, `fugue-ui`, `fugue-theme`, `fugue-devtools` and `fugue-content`.

The old names are deprecated on npm pointing to the new ones.
