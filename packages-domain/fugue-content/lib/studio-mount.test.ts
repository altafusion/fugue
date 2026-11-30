// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./studio-activation-gated.js', () => ({
  ensureStudioActivation: vi.fn(async () => {})
}))
vi.mock('nuxt-studio/app', () => ({}))

describe('mountNuxtStudioClient double-mount guard', () => {
  beforeEach(() => {
    vi.resetModules()
    document.body.innerHTML = ''
    vi.stubGlobal('useRuntimeConfig', () => ({
      public: {
        studio: {
          repository: { owner: 'o', repo: 'r' }
        }
      }
    }))
    ;(window as unknown as { useStudioHost: () => unknown }).useStudioHost = () => ({})
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    delete (window as unknown as { useStudioHost?: unknown }).useStudioHost
  })

  it('appends exactly one element for two concurrent calls', async () => {
    const { mountNuxtStudioClient } = await import('../app/utils/studio-mount')
    const [a, b] = await Promise.all([
      mountNuxtStudioClient(),
      mountNuxtStudioClient()
    ])
    expect(a).toBe(true)
    expect(b).toBe(true)
    expect(document.querySelectorAll('nuxt-studio')).toHaveLength(1)
  })

  it('is a no-op once mounted', async () => {
    const { mountNuxtStudioClient } = await import('../app/utils/studio-mount')
    await mountNuxtStudioClient()
    await expect(mountNuxtStudioClient()).resolves.toBe(true)
    expect(document.querySelectorAll('nuxt-studio')).toHaveLength(1)
  })

  it('does not append when another caller mounted during the import', async () => {
    const { mountNuxtStudioClient } = await import('../app/utils/studio-mount')
    const pending = mountNuxtStudioClient()
    // Simulate a foreign mount landing while the dynamic import is pending.
    document.body.appendChild(document.createElement('nuxt-studio'))
    await pending
    expect(document.querySelectorAll('nuxt-studio')).toHaveLength(1)
  })
})
