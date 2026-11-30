import type { Component } from 'vue'
import { createQeTools } from '../../lib/qe-tools'
import { canUsePrivilegedDevTools } from '../../lib/qe-tools/access'
import FugueContentQeToolsDrafts from '../components/FugueContentQeToolsDrafts.vue'
import FugueContentQeToolsSiteReset from '../components/FugueContentQeToolsSiteReset.vue'

const QE_TOOLS_URL_PARAM = 'qetools'

/** The slice of the fugue-devtools API used here. fugue-content never imports that package; it is only there when a site installs it. */
interface DevToolsRegistrar {
  registerSection: (section: {
    id: string
    label: string
    component: Component
    /** Lower numbers come first; the first visible section opens by default. */
    order?: number
    access?: 'public' | 'privileged'
  }) => () => void
  setAccessResolver: (resolver: () => boolean) => void
}

function hasQeToolsUrlParam(): boolean {
  return [
    ...new URLSearchParams(window.location.search).keys()
  ]
    .some(key => key.toLowerCase() === QE_TOOLS_URL_PARAM)
}

/**
 * Registers `window.qeTools` for operator troubleshooting (dev + production).
 * When `@altafusion/fugue-devtools` is installed, the drawer is the UI over it: the Studio drafts and Site Reset become (privileged)
 * sections and `?qetools` opens the drawer. Without it, `?qetools` or `?qetools=1` prints the console help on load.
 * The section is privileged, so this plugin also lets a signed-in Studio editor see it in production (in development it shows
 * for everyone). A site that wants a stricter or wider rule calls `setAccessResolver` itself after this runs. The gate is a
 * convenience, not security: the section only touches this browser's own drafts.
 */
export default defineNuxtPlugin({
  name: 'fugue-content:qe-tools',
  setup(nuxtApp) {
    if (typeof indexedDB === 'undefined')
      return

    window.qeTools = createQeTools()
    const sessionCheck = useFugueContentStudioSessionCheckCookie()

    // `app:created` runs after every plugin has set up, so the order of the layers does not matter.
    nuxtApp.hook('app:created', () => {
      const devtools = (nuxtApp as unknown as { $fugueDevtools?: DevToolsRegistrar }).$fugueDevtools
      if (devtools) {
        devtools.setAccessResolver(() => canUsePrivilegedDevTools(import.meta.dev, sessionCheck.value))
        devtools.registerSection({
          id: 'studio-drafts',
          label: 'Studio Drafts',
          order: -10,
          component: FugueContentQeToolsDrafts,
          access: 'privileged'
        })
        devtools.registerSection({
          id: 'site-reset',
          label: 'Site Reset',
          order: -5,
          component: FugueContentQeToolsSiteReset,
          access: 'privileged'
        })
        return
      }
      if (hasQeToolsUrlParam())
        window.qeTools?.help()
    })
  }
})
