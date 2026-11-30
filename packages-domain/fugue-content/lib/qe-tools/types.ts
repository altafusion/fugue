import type { SiteResetApi } from './site-reset'
import type { StudioDraftsApi } from './studio-drafts'

export interface QeTools {
  studioDrafts: StudioDraftsApi
  siteReset: SiteResetApi
  help: () => void
}

declare global {
  interface Window {
    qeTools?: QeTools
  }
}

export {}
