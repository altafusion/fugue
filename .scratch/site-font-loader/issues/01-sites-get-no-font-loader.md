Status: needs-triage
Reported: 2026-12-04, from the Camila site (`camilajessica`), on `@altafusion/*` 0.9.2

# Sites built from the template never load their fonts

## What happens

A site that follows `templates/fugue-content-site` declares its families in `nuxt.config.ts` (`fonts.families`) and sets
`--site-font-*` in `main.css`. Computed `font-family` then reads `Noto Sans` everywhere, but **no `@font-face` is emitted**
(`document.fonts.size === 0` on every page), so the browser silently uses the system font. Nothing errors.

## Cause

- `fugue-ui-base/nuxt.config.ts` sets `ui: { fonts: false }`. Its comment says "Products load typography (e.g. fugue-app-shell)".
- `fugue-app-shell` no longer declares fonts (fugue-theme changelog 5470fe8: "Sites that relied on the shell's Noto fonts must
  declare them"), and the template only declares them in `fonts.families`.
- `ui.fonts: false` means Nuxt UI does not register `@nuxt/fonts`, so `fonts.families` is read by nothing.

The move of typography to the site was right, but the loader was left off, so the template has the same gap as every site.

## Workaround attempted (does not work yet)

Setting `ui: { fonts: true }` in the site's `nuxt.config.ts` registers `@nuxt/fonts` and breaks the dev server (every page 500):

```
SyntaxError: The requested module 'h3' does not provide an export named 'H3'
  at node_modules/devframe/dist/instance-shell-*.mjs   (import { H3, ... } from "h3")
```

`@nuxt/fonts@1.2.0` depends on `devframe ^1.2.5` (1.4.0 installed), which imports `H3` from h3 v2, while `h3` resolves to
`1.15.11` (the version `@nuxt/fonts` itself declares). Not checked: whether `pnpm build` is affected, or only dev.

## Wanted

1. `fugue-ui-base` (or the shell) turns `@nuxt/fonts` on again, or documents the explicit opt-in, so `fonts.families` works.
2. The `h3` / `devframe` mismatch is resolved in the stack (override, pin, or an `@nuxt/fonts` update), and the template
   gets a test that fails when no `@font-face` is emitted.
3. Update the stale `ui-base` comment, and the Camila prototype comment that says "DM Mono already ships with the shell".

## Notes

- Per-page fonts added with `useHead` Google links (the Camila motion prototypes) are unaffected.
- Local tracking: `docs/status.md` in the Camila repo.

## Comments
