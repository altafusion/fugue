# 01: Explore a Nuxt DevTools tab for fugue-devtools sections

Status: closed 2026-12-24. Verdict: no-go (iframe tab does not work; PR #66 closed unmerged, branch `explore/nuxt-devtools-tab` deleted)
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

## Findings (2026-12-22)

Probe: a throwaway site in /tmp (nuxt 4.7.1, `@nuxt/devtools` 4.4.0, the layer linked in, `h3: 1.15.11` global override in
`pnpm-workspace.yaml`). `nuxt dev` would not bind a port here (`Unable to find a random port`, also with the sandbox off), so the tab
was checked by loading Nuxt in dev mode and calling the `devtools:customTabs` hook, not in the Nuxt DevTools UI. The UI is unverified.

- **addCustomTab in DevTools 4.** It still exists in `@nuxt/devtools-kit` 4.4.0 (latest on npmjs.org; the Apple mirror lags at 4.3.0).
  It is marked deprecated (`NDT_DEP_0005`; replacement `onDevtoolsReady((ctx) => ctx.docks.register(...))`) and the docks host does
  not yet cover `vnode` views or tab categories. Its body is only `nuxt.hook('devtools:customTabs', tabs => tabs.push(tab))`.
- **No kit needed.** The prototype (`packages-fugue/fugue-devtools/modules/nuxt-devtools-tab.ts`) uses that hook directly, so the
  layer adds no dependency at all. With no Nuxt DevTools installed the hook never fires and the module is inert. It is dev-only.
  If we later want the supported API, use `onDevtoolsReady` from kit 4.x as an optional import, not a dependency.
- **Result.** dev: the `fugue-devtools` tab is listed (one entry after a name guard; function modules ran twice through the layer).
  non-dev: nothing is added.
- **h3.** The module and kit 4.4.0 (deps: `nostics`, `tinyexec`; peers vite, nitro, `@nuxt/kit`, nitropack) need no h3. The h3 ^2 need
  comes from `devframe` and `@devframes/*`, i.e. from Nuxt DevTools 4 itself. With the global 1.15.11 override they resolve h3 1.x, which
  is the site's dev crash. The fugue workspace already carries `devframe>h3: ^2.1.2`; a site needs the same scoped override
  (plus `@devframes/*>h3`) only if it installs `@nuxt/devtools` 4. Our layer forces nothing.
- **Dev only, worth it?** Marginal. A tab cannot replace the drawer (live admin use). The prototype is an iframe of `/?qetools`, so it
  only gives the same drawer inside the Nuxt DevTools panel. Real value would come from native views per section, which need
  `ctx.docks` and an RPC from the app to the dev server, which is more work.
- **Access gate.** An iframe of the site runs the site's own resolver (dev default `isDev` is true), so it does not matter in dev.
  A native tab would bypass the gate and should stay dev-only.

## Result (2026-12-24)

The prototype was rebased, given a test, a README note and a changeset (PR #66, closed unmerged) and tried in a real `nuxt dev`: the
theme playground with `@nuxt/devtools` 4.4.0.

- **Listing works, opening does not.** The **Fugue** tab appears in the Nuxt DevTools panel sidebar (category `modules`, served by
  `getCustomTabs`; it is not an icon in the floating bar, which is built from the docks API). Clicking it makes the panel flash and then
  close, with no console error. The same happens with the iframe `src` set to `/` (no `?qetools`), so it is a nested copy of the site
  inside the panel, not the drawer. Not diagnosed further; the nested site also loads Vite DevTools `embedded.js`.
- **Icons.** The client fetches icons from `api.iconify.design` (it was rate-limited, 429, here). The fallback is a CSS class that exists
  only for icons in the client's own stylesheet, so use an `i-carbon-*` name from there (for example `i-carbon-data-enrichment`).
- **h3.** A site on `@nuxt/devtools` 4 needs scoped overrides `'@devframes/agentic>h3': ^2.1.2` and `'@devframes/hub>h3': ^2.1.2`
  (without them: `DF0079 ... 'h3' does not provide an export named 'defineHandler'`), on top of `devframe>h3`.

## Verdict

No-go for the iframe tab. The drawer and its "Dev tools" pill already do this job.

If revisited, two routes (neither tried):
1. A dock entry through `onDevtoolsReady((ctx) => ctx.docks.register(...))` (optional import from `@nuxt/devtools-kit` 4.x) that only
   opens and closes the real drawer on the page. Small. It would also put an icon in the floating bar.
2. Native views per section inside Nuxt DevTools, which need `ctx.docks` and an RPC from the app to the dev server. Large.
