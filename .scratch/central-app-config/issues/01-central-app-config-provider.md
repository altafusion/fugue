# Central App Config Provider for Server and Client

Status: needs-triage
Type: feature
Blocked by: none

Sites configure themselves in several places, and code that needs a value has to know which one. A single facility that serves
config to both server and client code would let layers (and packages promoted into Fugue) declare and read settings the same way.

Found while building the contact layer in the Camila site (`layers/contact`), which needs server-only settings (SMTP host, user,
password, the recipient) next to a few public ones, and should stay portable if it moves into Fugue.

## Today (Camila site, to confirm for Fugue)

- `site.config.ts` sections (identity, content, auth, studio, dev) merged by `defineFugueContentSite`.
- Each layer's `nuxt.config.ts` `runtimeConfig` (for example `videoGallery.mediaBase`, `contact.*`).
- Env vars (`NUXT_PUBLIC_*`, `NUXT_*`) set per environment (Netlify).
- Some values read straight from `app.config.ts` or hard-coded in a component or util.

## Scope

- Write down where config lives today across `@altafusion/*` and what each place is for (build time, server only, public).
- Propose one provider: one place a layer registers its settings (name, default, server-only or public, secret or not) and one
  way to read them, from server routes and from components, with the same names on both sides.
- Decide how secrets are marked so they never reach the client bundle, and how env var names are derived.
- Decide whether it wraps Nuxt `runtimeConfig` and `app.config` or replaces them (prefer wrapping).
- Define how a site overrides a layer's defaults, and how a layer promoted into Fugue declares its settings.

## Open questions

- Does this belong in `@altafusion/nuxt-base`, `fugue-app-shell` or a new package?
- Typed access: generate types from the registrations?
- Validation: check required settings at startup, and fail early with a clear message (zod is already in the `validation` catalog).
- Should Studio or the dev tools show the resolved config (secrets masked)?

## Acceptance

- A short design note and a decision on where it lives.
- A first slice: one real consumer (the contact layer's transport settings) reads its config through the provider on the server
  and a public setting through it on the client, with a test.

## Comments

- 2026-12-10: raised by the site owner while configuring the contact transport. The contact layer uses plain
  `runtimeConfig.contact` until this exists, so moving it over should be a small change.
- 2026-12-10: checked in the installed Nitro code (`nitropack/dist/runtime/internal/config.mjs`): `useAppConfig(event)` works in
  server routes but is inlined at build time with no env override (`applyEnv` runs only for `runtimeConfig`). So `app.config` is
  build-time and public; secrets and env-driven settings must be `runtimeConfig` under non-`public` keys. A provider has to
  bridge both behind one reading API, and mark which is which. (Nuxt docs pages for app config returned 404 when fetched; confirm
  against the docs.)
