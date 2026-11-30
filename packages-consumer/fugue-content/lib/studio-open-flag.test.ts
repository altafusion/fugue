import { describe, expect, it } from 'vitest'
import {
  consumeStudioOpenAfterSignInFlag,
  FUGUE_CONTENT_STUDIO_OPEN_AFTER_SIGN_IN_FLAG,
  markStudioOpenAfterSignIn,
  shouldOpenStudioAfterSignIn
} from './studio-open-flag'

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k)
  }
}

describe('studio open-after-sign-in flag', () => {
  it('mark sets the flag and consume reads then clears it', () => {
    const storage = memoryStorage()
    markStudioOpenAfterSignIn(storage)
    expect(storage.data.has(FUGUE_CONTENT_STUDIO_OPEN_AFTER_SIGN_IN_FLAG)).toBe(true)
    expect(consumeStudioOpenAfterSignInFlag(storage)).toBe(true)
    expect(storage.data.size).toBe(0)
    expect(consumeStudioOpenAfterSignInFlag(storage)).toBe(false)
  })

  it('opens when flag and session cookie are both present, exactly once', () => {
    const storage = memoryStorage()
    markStudioOpenAfterSignIn(storage)
    expect(shouldOpenStudioAfterSignIn('true', storage)).toBe(true)
    expect(shouldOpenStudioAfterSignIn('true', storage)).toBe(false)
  })

  it('does not open without the flag (plain reload)', () => {
    expect(shouldOpenStudioAfterSignIn('true', memoryStorage())).toBe(false)
  })

  it('does not open without the cookie, but still clears the flag', () => {
    const storage = memoryStorage()
    markStudioOpenAfterSignIn(storage)
    expect(shouldOpenStudioAfterSignIn(null, storage)).toBe(false)
    expect(storage.data.size).toBe(0)
  })

  it('tolerates missing or throwing storage', () => {
    expect(shouldOpenStudioAfterSignIn('true', null)).toBe(false)
    const broken = {
      getItem: () => { throw new Error('blocked') },
      setItem: () => { throw new Error('blocked') },
      removeItem: () => { throw new Error('blocked') }
    }
    expect(() => markStudioOpenAfterSignIn(broken)).not.toThrow()
    expect(consumeStudioOpenAfterSignInFlag(broken)).toBe(false)
  })
})
