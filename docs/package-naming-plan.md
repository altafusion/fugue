# Package names and descriptions: draft for sign-off

Status: DRAFT, nothing here is applied. Names marked (proposed) are not decided.

## Principle

The layering is sound and stays as is. The problem is that names and descriptions
do not say where a package sits. Every description should say what the package adds
and what it extends or is for.

```
nuxt-base  <-  fugue-ui-base  <-  fugue-ui  <-  fugue-app-shell, fugue-devtools, fugue-workflow
                              <-  fugue-theme (optional)
fugue-app-shell  <-  fugue-content
```

`fugue-ui-base` is not merged into `nuxt-base` (docus-site brings its own Nuxt UI and
must not get a second one) and not merged into `fugue-ui` (`fugue-theme` must work
without the widgets).

## Final names and descriptions

| Today | Final name | Description |
|---|---|---|
| `nuxt-base` | `@altafusion/nuxt-base` (keep) | Non-UI Nuxt base layer: shared modules, TypeScript config and tsconfig template, dev-server helpers and a docus typecheck module. Foundation for all Altafusion Nuxt layers. |
| `fugue-nuxt-ui` | `@altafusion/fugue-ui-base` | Nuxt UI + Tailwind foundation layer. Extends nuxt-base. No brand tokens, fonts or widgets. |
| `fugue-ui` | `@altafusion/fugue-ui` (keep) | Generic Vue UI widgets on Nuxt UI. Extends fugue-ui-base. |
| `fugue-theme` | `@altafusion/fugue-theme` (keep) | Optional neutral theme layer on fugue-ui-base: tokens, theme CSS, Tailwind entry, dark canvas. Sites override tokens with their own brand. |
| `fugue-simple-auth` | `@altafusion/fugue-access-gate` | Optional access-key gate for Nuxt apps: session cookie, SSR-safe Netlify deploy. Not user authentication; Studio sign-in is separate. |
| `shell` | `@altafusion/fugue-app-shell` | Neutral site chrome layer on fugue-ui and fugue-theme: layouts, header/footer and nav composables. Sites override by file path; brand lives in the site. |
| `eslint-config` | `@altafusion/eslint-config-preset` | Shared ESLint config factories and stylistic defaults for Altafusion packages. |
| `fugue-content` | keep | Editorial pages, Studio and MDC with fugue-app-shell. |
| `fugue-devtools` | `@altafusion/fugue-devtools` (keep) | QE and Dev helpers supporting tools. |
| `fugue-workflow` | keep | Domain-free workflow orchestrator engine and generic wizard UI, as a Nuxt layer. |
| `msw` | `@altafusion/msw-mock-kit` | Mock API toolkit built on MSW: browser/node setup, mock DB helpers, optional shared handlers. |
| `fugue-storage`, `test-kit` | keep | No change. |

Notes:
- `fugue-ui-base` was chosen over `fugue-base` because a bare "base" repeats the
  ambiguity with `nuxt-base`.
- `nuxt-base` keeps its dev CLI for now. Splitting it into `@altafusion/nuxt-dev-cli`
  is optional and not part of this plan unless you want it.

## Folder and cleanup items

- `packages-consumer/` to `packages-domain` (folder only; not published).
- Delete empty `packages-fugue/fugue-devtools-persist/` (leftover from 0.5.0).
- `fugue-nuxt-ui` folder follows its package name (`fugue-ui-base`).
- Fixed already (uncommitted): stale header comment in `nuxt-base/nuxt.config.ts`.

## Open decisions

1. DECIDED: `fugue-access-gate`, `fugue-app-shell`, and qetools as the user-facing name.
2. DECIDED: no brand package. Brand (Noto font declarations, `brand-variants.css`, `tailwind-shell.css`) moves out of shell into the site template (`templates/fugue-content-site`). fugue-app-shell becomes neutral chrome and declares its dependency on fugue-theme. Layers cannot subtract array config (fonts), so brand stays out of extended layers. Extract a brand package only if a second site needs the same brand. Not verified: whether shell components depend on the brand-theme plugin/switcher, and what Camila uses.
3. DECIDED: qetools is the user-facing name (`?qetools`, `qeTools` API), but the package stays `fugue-devtools` for now.
5. DECIDED: `msw` becomes `msw-mock-kit`.
4. DECIDED: no `nuxt-base` dev CLI split for now.

## Mechanics (when approved)

- Rename in ONE release, since versions are lockstep. No compatibility shims.
- Each new npm name needs the bootstrap: hand-publish a placeholder, then
  `npm trust github ... --allow-publish`. Deprecate the old names pointing to new ones. Scripted in `scripts/npm-bootstrap.sh` (placeholders, trust, deprecate, status). `msw-mock-kit` is private, so only four names need it.
- Update `alias.ts`, vitest project config, `pnpm-workspace.yaml`, `--filter` scripts,
  READMEs, templates (`templates/fugue-content-site`) and the separate content-site template repo.
- Camila: update `package.json` and the `minimumReleaseAgeExclude` lists for the new names.
