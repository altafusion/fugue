/* eslint-disable no-console -- console API is the operator surface for qeTools */

import type { QeTools } from './types'
import { createSiteResetApi } from './site-reset'
import { createStudioDraftsApi } from './studio-drafts'

export { createSiteResetApi, runSiteReset } from './site-reset'
export type { SiteResetApi, SiteResetReport, SiteResetStep } from './site-reset'
export { createStudioDraftsApi, STUDIO_DRAFT_DB } from './studio-drafts'
export type {
  StudioDraftKind,
  StudioDraftRecord,
  StudioDraftsApi,
  StudioDraftStatus,
  StudioDraftSummary
} from './studio-drafts'
export type { QeTools } from './types'

export function createQeTools(): QeTools {
  const studioDrafts = createStudioDraftsApi()
  const siteReset = createSiteResetApi()

  return {
    studioDrafts,
    siteReset,
    help() {
      console.info(`qeTools — Fugue Content troubleshooting (browser console)

Studio drafts (IndexedDB on production Netlify — not local dev disk):
  await qeTools.studioDrafts.list()
  await qeTools.studioDrafts.get('en/fragments/location.md')
  await qeTools.studioDrafts.deleteOne('en/fragments/location.md')
  await qeTools.studioDrafts.deleteMatching('location')
  await qeTools.studioDrafts.clearAll()
  await qeTools.studioDrafts.clearMedia()

Start fresh (close the Studio panel first; signs you out of everything on this origin):
  await qeTools.siteReset.run()                    // cookies, storage, IndexedDB, caches, service workers
  await qeTools.siteReset.run({ reload: true })    // same, then reload

After delete/clear: hard refresh (Cmd+Shift+R / Ctrl+Shift+R).
Docs: developer-docs User Content Workflows → Undo and Revert`)
    }
  }
}
