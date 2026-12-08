---
'@altafusion/fugue-ui-base': patch
---

Turn `@nuxt/fonts` back on (`ui.fonts: true`), so a site's `fonts.families` emit `@font-face` again. Without it sites silently fell back to the system font. Also fixes the `H3` export dev crash by resolving `devframe` against h3 2.x.
