/* eslint-disable no-console -- asserts on the console API that is the qeTools operator surface */
import type { SiteResetEnv } from './site-reset'
import { describe, expect, it, vi } from 'vitest'
import { createSiteResetApi, readCookieNames, runSiteReset, STUDIO_SESSION_ROUTE } from './site-reset'
import 'fake-indexeddb/auto'

function openDb(name: string): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(name)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

function fakeEnv(overrides: Partial<SiteResetEnv> = {}) {
  const cookies = new Map([
    ['studio-session-check', 'true'],
    ['theme', 'dark']
  ])
  const setCookie = vi.fn((value: string) => {
    const [name] = value.split('=')
    cookies.delete(name!)
  })
  const env: SiteResetEnv = {
    fetch: vi.fn(async () => ({ ok: true, status: 200 })),
    getCookie: () => [...cookies].map(([k, v]) => `${k}=${v}`).join('; '),
    setCookie,
    localStorage: {
      clear: vi.fn()
    },
    sessionStorage: {
      clear: vi.fn()
    },
    indexedDB,
    caches: {
      keys: vi.fn(async () => ['a', 'b']),
      delete: vi.fn(async () => true)
    },
    serviceWorker: {
      getRegistrations: vi.fn(async () => [
        {
          unregister: vi.fn(async () => true)
        }
      ])
    },
    reload: vi.fn(),
    ...overrides
  }
  return { env, cookies, setCookie }
}

describe('readCookieNames', () => {
  it('returns the names only, ignoring blanks', () => {
    expect(readCookieNames('a=1; b=2;  ; c=')).toEqual(['a', 'b', 'c'])
    expect(readCookieNames('')).toEqual([])
  })
})

describe('runSiteReset', () => {
  it('signs out on the server first with DELETE, then clears everything', async () => {
    const { env, cookies } = fakeEnv()
    await (await openDb('studio-v1-document')).close()

    const report = await runSiteReset(env)

    expect(env.fetch).toHaveBeenCalledWith(STUDIO_SESSION_ROUTE, { method: 'DELETE' })
    expect(cookies.size).toBe(0)
    expect(env.localStorage!.clear).toHaveBeenCalled()
    expect(env.sessionStorage!.clear).toHaveBeenCalled()
    expect(env.caches!.delete).toHaveBeenCalledTimes(2)
    expect((await indexedDB.databases()).map(db => db.name)).not.toContain('studio-v1-document')
    expect(report.ok).toBe(true)
    expect(report.steps.map(item => item.name)).toEqual([
      'studioSession',
      'cookies',
      'localStorage',
      'sessionStorage',
      'indexedDB',
      'caches',
      'serviceWorkers'
    ])
  })

  it('keeps going and reports a failed step when the server sign-out answers an error', async () => {
    const { env, cookies } = fakeEnv({
      fetch: vi.fn(async () => ({ ok: false, status: 404 }))
    })

    const report = await runSiteReset(env)

    expect(report.ok).toBe(false)
    expect(report.steps[0]).toMatchObject({ name: 'studioSession', ok: false })
    expect(report.steps[0]!.detail).toContain('404')
    expect(cookies.size).toBe(0)
  })

  it('keeps going when fetch rejects', async () => {
    const { env } = fakeEnv({
      fetch: vi.fn(async () => { throw new Error('offline') })
    })
    const report = await runSiteReset(env)
    expect(report.steps[0]).toMatchObject({ ok: false, detail: 'offline' })
    expect(report.steps.slice(1).every(item => item.ok)).toBe(true)
  })

  it('reports a database that is still open instead of hanging', async () => {
    const { env } = fakeEnv()
    const held = await openDb('studio-v1-media')
    held.onversionchange = () => {} // a real Studio ignores it too, which is what blocks the delete

    const report = await runSiteReset(env)
    held.close()

    const idb = report.steps.find(item => item.name === 'indexedDB')!
    expect(idb.ok).toBe(false)
    expect(idb.detail).toContain('studio-v1-media')
    expect(report.ok).toBe(false)
  })

  it('skips what the browser lacks without failing', async () => {
    const report = await runSiteReset({})
    expect(report.ok).toBe(true)
    expect(report.steps.every(item => item.detail.startsWith('skipped'))).toBe(true)
    expect(report.steps.find(item => item.name === 'localStorage')!.detail).toBe('skipped: not available')
  })

  it('reloads only when asked', async () => {
    const first = fakeEnv()
    await runSiteReset(first.env)
    expect(first.env.reload).not.toHaveBeenCalled()

    const second = fakeEnv()
    await runSiteReset(second.env, { reload: true })
    expect(second.env.reload).toHaveBeenCalledTimes(1)
  })
})

describe('createSiteResetApi', () => {
  it('prints the steps and a reload hint', async () => {
    vi.spyOn(console, 'table').mockImplementation(() => {})
    const info = vi.spyOn(console, 'info').mockImplementation(() => {})
    const { env } = fakeEnv()

    const report = await createSiteResetApi(() => env).run()

    expect(report.ok).toBe(true)
    expect(console.table).toHaveBeenCalledWith(report.steps)
    expect(info).toHaveBeenCalledWith(expect.stringContaining('Reload'))
    vi.restoreAllMocks()
  })
})
