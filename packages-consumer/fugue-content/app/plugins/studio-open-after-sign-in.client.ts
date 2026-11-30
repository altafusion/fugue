import { onNuxtReady } from '#app'
import { openFugueContentStudioEditorPanel } from '../../lib/studio-auto-open'
import { shouldOpenStudioAfterSignIn } from '../../lib/studio-open-flag'

/**
 * Open Studio once, right after the OAuth return. Deliberately onNuxtReady only — not page:finish
 * and not per navigation — so a plain reload or SPA navigation never re-mounts the editor.
 */
export default defineNuxtPlugin(() => {
  if (!useRuntimeConfig().public.studio?.route)
    return

  const sessionCheck = useFugueContentStudioSessionCheckCookie()

  onNuxtReady(() => {
    if (shouldOpenStudioAfterSignIn(sessionCheck.value))
      void openFugueContentStudioEditorPanel()
  })
})
