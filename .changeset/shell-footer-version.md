---
"@altafusion/fugue-app-shell": minor
---

The default footer shows the site's version (`v1.2.3`) after the copyright line when the `@altafusion/fugue-devtools` layer is extended (it reads the site's `package.json` at build time). Without that layer nothing is shown. `templates/fugue-content-site` now extends `@altafusion/fugue-devtools`, like the Camila site.
