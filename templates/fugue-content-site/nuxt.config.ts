import { defineFugueContentSite } from '@altafusion/fugue-content/define-site'
import { siteConfig, siteConfigTheme } from './site.config'

export default defineNuxtConfig({
  ...defineFugueContentSite(siteConfig, siteConfigTheme),

  /** Site typography. Declared here, not in a layer: layer array config concatenates and cannot be subtracted. */
  fonts: {
    families: [
      {
        name: 'Noto Sans',
        provider: 'google',
        weights: [300, 400, 500, 600, 700],
        global: true
      },
      { name: 'Noto Sans Display', provider: 'google' },
      { name: 'DM Mono', provider: 'google' }
    ]
  }
})
