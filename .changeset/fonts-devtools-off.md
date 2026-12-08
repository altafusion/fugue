---
'@altafusion/fugue-ui-base': patch
---

Set `fonts.devtools: false`, so the `@nuxt/fonts` devtools tab no longer loads `devframe`. Sites that pin h3 1.x (as `@nuxt/content` requires) crashed `nuxt dev` with "does not provide an export named 'H3'", and the `devframe>h3` pnpm override from 0.9.3 never reached consumers. Sites need no override. They can set `fonts.devtools: true` to get the tab back, together with an h3 2.x resolution for `devframe`.
