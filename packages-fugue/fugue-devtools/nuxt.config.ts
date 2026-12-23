/**
 * @altafusion/fugue-devtools — Nuxt layer
 *
 * Generic dev overlay shell (non-modal UDrawer, dock, sections).
 * Product adapters supply domain sections and visibility.
 */

/// <reference path="./types/nuxt-fugue-devtools.d.ts" />

import type { Nuxt } from 'nuxt/schema'
import { fileURLToPath } from 'node:url'
import fugueDevtoolsTabModule from './modules/nuxt-devtools-tab'
import { readAltafusionPackages } from './utils/readAltafusionPackages'
import { readAppInfo } from './utils/readAppInfo'

const layerRoot = fileURLToPath(new URL('.', import.meta.url))

export default defineNuxtConfig({
  extends: ['@altafusion/fugue-ui'],

  alias: {
    '#devtools': layerRoot,
  },

  modules: [
    // Dev only: a Nuxt DevTools tab for the drawer (prototype, no extra dependency).
    fugueDevtoolsTabModule,
    // Reads the site's installed `@altafusion/*` packages and versions, and its own name, version and commit, for the Diagnostics section (once, at build time).
    (_options: unknown, nuxt: Nuxt) => {
      const current = nuxt.options.runtimeConfig.public.fugueDevtools
      nuxt.options.runtimeConfig.public.fugueDevtools = {
        ...current,
        packages: readAltafusionPackages(nuxt.options.rootDir),
        // What the site sets in its own `nuxt.config` (say, a release name) wins over what is read here.
        app: {
          ...readAppInfo(nuxt.options.rootDir),
          ...current.app,
        },
      }
    },
  ],

  // Ship the type augmentations (`$fugueDevtools`, runtime config) to every site that extends this layer.
  hooks: {
    'prepare:types': ({ references }) => {
      references.push({
        path: fileURLToPath(new URL('./types/nuxt-fugue-devtools.d.ts', import.meta.url)),
      })
    },
  },

  css: [
    fileURLToPath(new URL('./assets/css/devtools-panel.css', import.meta.url)),
  ],

  runtimeConfig: {
    public: {
      fugueDevtools: {
        /** Set `false` when a product adapter registers its own devtools API at the app layer. */
        registerPlugin: true,
        openParams: ['qetools'],
        innerToggleParams: ['devtoolstoggle'],
        persistNamespace: 'app',
        persistKey: 'devtools',
        /** Where the drawer docks the first time (the user can move it). */
        defaultPosition: 'bottom',
      },
    },
  },
})
