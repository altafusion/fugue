---
'@altafusion/fugue-devtools': minor
---

Dev only: when Nuxt DevTools is installed, a **Fugue** tab lists the drawer (an iframe of the site with the drawer opened). It uses the `devtools:customTabs` hook directly, so there is no new dependency, and it does nothing in production or without Nuxt DevTools.
