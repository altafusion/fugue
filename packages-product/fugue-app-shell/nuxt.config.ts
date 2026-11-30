/**
 * @altafusion/fugue-app-shell — Nuxt layer
 *
 * Site layouts (default, minimal), product layout (Nuxt UI page chrome),
 * shell composables, runtime brand switcher with its CSS (`assets/css/brand-variants.css`),
 * and landing/shell section CSS. No fonts: sites declare their own (see fugue-theme `--site-font-*`).
 * Extends fugue-ui for generic widgets.
 */

/// <reference path="./types/nuxt-shell.d.ts" />

import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { nuxtUiLucideIcons } from './lib/nuxt-ui-icons'

const layerRoot = fileURLToPath(new URL('.', import.meta.url))

export default defineNuxtConfig({
  extends: ['@altafusion/fugue-ui'],

  css: [
    resolve(layerRoot, './assets/css/brand-variants.css'),
    resolve(layerRoot, './assets/css/shell-sections.css')
  ],

  icon: {
    clientBundle: {
      icons: [...nuxtUiLucideIcons]
    },
    serverBundle: {
      collections: ['lucide']
    }
  },

  imports: {
    dirs: [
      resolve(layerRoot, 'utils')
    ]
  },

  components: [
    {
      path: './components',
      pathPrefix: false
    }
  ]
})
