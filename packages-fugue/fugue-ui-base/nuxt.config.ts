/**
 * @altafusion/fugue-ui-base — unbranded Nuxt UI base for the Fugue family.
 *
 * Registers @nuxt/ui + @nuxt/eslint (apps must directly extend a layer that registers
 * @nuxt/eslint for the app-root eslint hook — this layer or e.g. @altafusion/fugue-theme;
 * see packages-platform/nuxt-base/modules.ts).
 * NO font families (a site declares its own; @nuxt/fonts is on to load them), NO brand tokens, NO color mapping — optional @altafusion/fugue-theme adds theme/tokens.
 */

import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export default defineNuxtConfig({
  extends: ['@altafusion/nuxt-base'],

  modules: ['@nuxt/eslint', '@nuxt/ui'],

  /**
   * Registers @nuxt/fonts so a site's `fonts.families` emit @font-face. The layers declare no families of their own
   * (sites do, see fugue-theme `--site-font-*`), so nothing is fetched unless a site asks for it.
   */
  ui: {
    fonts: true,
  },

  /**
   * @nuxt/fonts' devtools tab loads `devframe`, which imports `H3` from h3 2.x. A site that pins h3 1.x (@nuxt/content needs it)
   * crashes `nuxt dev` with "does not provide an export named 'H3'", and a pnpm override in this repo does not reach consumers.
   * Off by default here, a site can still turn it on. qetools (fugue-devtools) is the Fugue debugger.
   */
  fonts: {
    devtools: false,
  },

  css: [
    resolve(__dirname, './assets/css/nuxt-ui.css'),
  ],

  // Ship the `fonts` option types to every site that extends this layer (see types/nuxt-fonts.d.ts).
  hooks: {
    // `nodeReferences` is the project that type-checks `nuxt.config.ts` itself, which is where `fonts` is written.
    'prepare:types': ({ references, nodeReferences }) => {
      const path = fileURLToPath(new URL('./types/nuxt-fonts.d.ts', import.meta.url))
      references.push({ path })
      nodeReferences.push({ path })
    },
  },
})
