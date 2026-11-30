/* eslint-disable no-console -- console API is the operator surface for qeTools */

/** Server route that clears the HttpOnly Studio session and the `studio-session-check` cookie (nuxt-studio `session.delete`). */
export const STUDIO_SESSION_ROUTE = '/__nuxt_studio/auth/session'

export type SiteResetStepName
  = | 'studioSession'
    | 'cookies'
    | 'localStorage'
    | 'sessionStorage'
    | 'indexedDB'
    | 'caches'
    | 'serviceWorkers'

export interface SiteResetStep {
  name: SiteResetStepName
  ok: boolean
  /** Short human text: what was cleared, or why it was not. */
  detail: string
}

export interface SiteResetReport {
  steps: SiteResetStep[]
  /** True when every step succeeded. A blocked database still counts as a failure so the operator reloads and retries. */
  ok: boolean
}

export interface SiteResetOptions {
  /** Reload the page when done (default false). */
  reload?: boolean
}

/** The browser surface the reset touches, injectable so it can be tested without a browser. Every member is optional. */
export interface SiteResetEnv {
  fetch?: (input: string, init?: { method: string }) => Promise<{ ok: boolean, status: number }>
  getCookie?: () => string
  setCookie?: (value: string) => void
  localStorage?: Pick<Storage, 'clear'>
  sessionStorage?: Pick<Storage, 'clear'>
  indexedDB?: Pick<IDBFactory, 'databases' | 'deleteDatabase'>
  caches?: Pick<CacheStorage, 'keys' | 'delete'>
  serviceWorker?: { getRegistrations: () => Promise<ReadonlyArray<{ unregister: () => Promise<boolean> }>> }
  reload?: () => void
}

export interface SiteResetApi {
  /**
   * Sign out of Studio on the server, then clear this origin's cookies, web storage, IndexedDB, Cache Storage and service
   * workers. Close the Studio panel first: it keeps its draft databases open, so deleting them waits until a reload.
   */
  run: (_options?: SiteResetOptions) => Promise<SiteResetReport>
}

const EXPIRED = 'expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/'

function browserEnv(): SiteResetEnv {
  return {
    fetch: (input, init) => window.fetch(input, init),
    getCookie: () => document.cookie,
    setCookie: (value) => { document.cookie = value },
    localStorage: window.localStorage,
    sessionStorage: window.sessionStorage,
    indexedDB: window.indexedDB,
    caches: typeof caches === 'undefined'
      ? undefined
      : caches,
    serviceWorker: navigator.serviceWorker,
    reload: () => window.location.reload()
  }
}

function describeError(error: unknown): string {
  return error instanceof Error
    ? error.message
    : String(error)
}

async function step(name: SiteResetStepName, task: () => Promise<string> | string): Promise<SiteResetStep> {
  try {
    return { name, ok: true, detail: await task() }
  } catch (error) {
    return {
      name,
      ok: false,
      detail: describeError(error)
    }
  }
}

/** Names of the cookies JavaScript can see (HttpOnly cookies are not in `document.cookie`). */
export function readCookieNames(cookieString: string): string[] {
  return cookieString
    .split(';')
    .map(part => part.split('=')[0]!.trim())
    .filter(Boolean)
}

function deleteDatabase(env: Pick<IDBFactory, 'deleteDatabase'>, name: string): Promise<'deleted' | 'blocked'> {
  return new Promise((resolve, reject) => {
    const request = env.deleteDatabase(name)
    request.onsuccess = () => resolve('deleted')
    request.onerror = () => reject(request.error ?? new Error(`Failed to delete ${name}`))
    // Another tab or the Studio panel still has it open; the delete completes once that connection closes.
    request.onblocked = () => resolve('blocked')
  })
}

export async function runSiteReset(env: SiteResetEnv, options: SiteResetOptions = {}): Promise<SiteResetReport> {
  const steps: SiteResetStep[] = []

  steps.push(await step('studioSession', async () => {
    if (!env.fetch)
      return 'skipped: fetch is not available'
    const response = await env.fetch(STUDIO_SESSION_ROUTE, { method: 'DELETE' })
    if (!response.ok)
      throw new Error(`DELETE ${STUDIO_SESSION_ROUTE} answered ${response.status} (no Studio session, or the site has no Studio)`)
    return 'signed out of Studio on the server'
  }))

  steps.push(await step('cookies', () => {
    if (!env.getCookie || !env.setCookie)
      return 'skipped: cookies are not available'
    const names = readCookieNames(env.getCookie())
    for (const name of names)
      env.setCookie(`${name}=; ${EXPIRED}`)
    return `expired ${names.length} cookie(s) visible to JavaScript (HttpOnly cookies need the server sign-out above or DevTools)`
  }))

  steps.push(await step('localStorage', () => {
    env.localStorage?.clear()
    return env.localStorage ? 'cleared' : 'skipped: not available'
  }))

  steps.push(await step('sessionStorage', () => {
    env.sessionStorage?.clear()
    return env.sessionStorage ? 'cleared' : 'skipped: not available'
  }))

  steps.push(await step('indexedDB', async () => {
    const factory = env.indexedDB
    if (!factory)
      return 'skipped: IndexedDB is not available'
    const names = (await factory.databases()).map(db => db.name).filter((name): name is string => Boolean(name))
    const results = await Promise.all(names.map(async name => ({ name, result: await deleteDatabase(factory, name) })))
    const blocked = results.filter(item => item.result === 'blocked').map(item => item.name)
    if (blocked.length)
      throw new Error(`deleted ${results.length - blocked.length} of ${results.length}; still open (close Studio, reload, run again): ${blocked.join(', ')}`)
    return `deleted ${results.length} database(s)`
  }))

  steps.push(await step('caches', async () => {
    if (!env.caches)
      return 'skipped: Cache Storage is not available'
    const keys = await env.caches.keys()
    await Promise.all(keys.map(key => env.caches!.delete(key)))
    return `deleted ${keys.length} cache(s)`
  }))

  steps.push(await step('serviceWorkers', async () => {
    if (!env.serviceWorker)
      return 'skipped: service workers are not available'
    const registrations = await env.serviceWorker.getRegistrations()
    await Promise.all(registrations.map(registration => registration.unregister()))
    return `unregistered ${registrations.length} service worker(s)`
  }))

  const report: SiteResetReport = {
    steps,
    ok: steps.every(item => item.ok)
  }
  if (options.reload)
    env.reload?.()
  return report
}

export function createSiteResetApi(env: () => SiteResetEnv = browserEnv): SiteResetApi {
  return {
    async run(options) {
      const report = await runSiteReset(env(), options)
      console.table(report.steps)
      if (!options?.reload)
        console.info('[qeTools.siteReset] Done. Reload the page to start fresh.')
      return report
    }
  }
}
