# 01: Explore a Nuxt DevTools tab for fugue-devtools sections

Status: needs-triage
Priority: P3
Blocked by: none
Type: exploration
Requested by: the Camila site owner, 2026-12-22

## Problem

`@altafusion/fugue-devtools` is an in-app drawer (`?qetools`). Its README says it is "Not a Nuxt DevTools tab (out of scope for
now)". The owner wants to explore listing the same sections inside Nuxt DevTools during development.

## What the Camila site found (2026-12-22)

- Adding `@nuxt/devtools` ^4.4.0 to the site broke dev: `The requested module 'h3' does not provide an export named 'H3'`.
  `@nuxt/devtools` 4 pulls `devframe` and `@devframes/*`, which need h3 ^2.0.8. The site pins `h3: 1.15.11` through a pnpm override
  (Nuxt Content SSR queries break on h3 2.x). A scoped override (`devframe>h3`, `@devframes/*>h3`) worked, but it is a cost every
  site would pay. The site reverted it.
- Nuxt installs Nuxt DevTools itself in dev when `devtools.enabled` is true. `fugue-devtools` should NOT depend on `@nuxt/devtools`.
- `@nuxt/devtools-kit` (3.4.4 in the site, peer `vite >=6`, no h3 need) offers `addCustomTab`. A small Nuxt module in the layer
  could register tabs from the section registry (the registry does not depend on the UI).

## To find out

- Does Nuxt DevTools 4 still support `addCustomTab` (iframe and launch tabs) as in 3.x? Which kit version should the module use?
- Dev only: the drawer also works on the live site for admins; a tab does not replace it. Is that worth it?
- The tab would not reuse the access gate (`setAccessResolver`); decide whether that matters in dev.
- Verify nothing here forces h3 2.x on sites that keep the h3 1.x override.

## Acceptance (for the exploration)

A short note or prototype on a branch answering the questions above, with a go or no-go.
