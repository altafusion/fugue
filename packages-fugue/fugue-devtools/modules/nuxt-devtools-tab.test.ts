import type { Nuxt } from 'nuxt/schema'
import { describe, expect, it } from 'vitest'
import fugueDevtoolsTabModule from './nuxt-devtools-tab'

type Hook = (tabs: Array<{ name: string, view: { src: string } }>) => void

function fakeNuxt(dev: boolean, openParams?: string[]) {
  const hooks: Record<string, Hook[]> = {}
  const nuxt = {
    options: {
      dev,
      runtimeConfig: {
        public: {
          fugueDevtools: openParams
            ? { openParams }
            : {},
        },
      },
    },
    hook: (name: string, fn: Hook) => { (hooks[name] ??= []).push(fn) },
  } as unknown as Nuxt
  return { nuxt, hooks }
}

describe('nuxt devtools tab module', () => {
  it('registers nothing outside dev', () => {
    const { nuxt, hooks } = fakeNuxt(false)
    fugueDevtoolsTabModule({}, nuxt)
    expect(hooks['devtools:customTabs']).toBeUndefined()
  })

  it('adds one tab pointing at the default open param', () => {
    const { nuxt, hooks } = fakeNuxt(true)
    fugueDevtoolsTabModule({}, nuxt)
    const tabs: Array<{ name: string, view: { src: string } }> = []
    hooks['devtools:customTabs']![0]!(tabs)
    expect(tabs).toHaveLength(1)
    expect(tabs[0]!.name).toBe('fugue-devtools')
    expect(tabs[0]!.view.src).toBe('/?qetools')
  })

  it('uses the first configured open param and does not add the tab twice', () => {
    const { nuxt, hooks } = fakeNuxt(true, ['admin', 'qetools'])
    fugueDevtoolsTabModule({}, nuxt)
    fugueDevtoolsTabModule({}, nuxt)
    const tabs: Array<{ name: string, view: { src: string } }> = []
    for (const fn of hooks['devtools:customTabs']!) fn(tabs)
    expect(tabs).toHaveLength(1)
    expect(tabs[0]!.view.src).toBe('/?admin')
  })
})
