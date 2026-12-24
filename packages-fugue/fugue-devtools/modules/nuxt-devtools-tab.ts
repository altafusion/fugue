/**
 * Prototype (exploration, ticket 01): list the fugue-devtools drawer in Nuxt DevTools during dev.
 *
 * Registers through the `devtools:customTabs` hook, which is all `addCustomTab` from
 * `@nuxt/devtools-kit` does (kit 3.x and 4.x). Using the hook directly means this layer adds
 * no dependency: not `@nuxt/devtools`, not the kit, and nothing that needs h3 2.x.
 * If Nuxt DevTools is not installed the hook is never called and this module does nothing.
 */
import type { Nuxt } from 'nuxt/schema'

interface FugueDevtoolsTab {
  name: string
  title: string
  icon: string
  view: { type: 'iframe', src: string }
}

export default function fugueDevtoolsTabModule(_options: unknown, nuxt: Nuxt): void {
  if (!nuxt.options.dev)
    return

  const params = nuxt.options.runtimeConfig.public.fugueDevtools?.openParams ?? ['qetools']
  const open = params[0] ?? 'qetools'

  // `devtools:customTabs` is not in Nuxt's hook types unless `@nuxt/devtools-kit` is installed.
  ;(nuxt.hook as (name: string, fn: (tabs: FugueDevtoolsTab[]) => void) => void)('devtools:customTabs', (tabs) => {
    // Function modules are not deduped by Nuxt and this one ran twice through the layer, so guard by name.
    if (tabs.some(t => t.name === 'fugue-devtools'))
      return
    tabs.push({
      name: 'fugue-devtools',
      title: 'Fugue',
      // `i-carbon-*` has a class in the DevTools client's own CSS, so it renders even when the Iconify API rate-limits (429).
      icon: 'i-carbon-data-enrichment',
      // The site itself with the drawer opened: same sections, same registry.
      view: { type: 'iframe', src: `/?${open}` },
    })
  })
}
