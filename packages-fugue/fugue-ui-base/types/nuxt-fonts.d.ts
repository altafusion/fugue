/**
 * Types the top-level `fonts` option of `nuxt.config`. Nuxt UI registers @nuxt/fonts, but the module does not type the key
 * for a site's own config unless the site lists it in `modules`. Loosely typed on purpose: @nuxt/fonts is not a dependency here.
 */
interface FugueFontFamily {
  name: string
  provider?: string
  weights?: Array<number | string>
  styles?: string[]
  global?: boolean
  [key: string]: unknown
}

interface FugueFontsConfig {
  families?: FugueFontFamily[]
  [key: string]: unknown
}

declare module '@nuxt/schema' {
  interface NuxtConfig {
    fonts?: FugueFontsConfig | false
  }
  interface NuxtConfigInput {
    fonts?: FugueFontsConfig | false
  }
}

export {}
