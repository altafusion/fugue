---
"@altafusion/fugue-devtools": patch
---

Import the persist types by relative path inside the layer, so a site that extends the layer from the monorepo can type-check it (the `#devtools` alias is not resolved by the stricter node type-check project).
