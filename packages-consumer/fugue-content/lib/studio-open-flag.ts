import { isFugueContentStudioSessionCheck } from './studio-session'

/** sessionStorage flag set just before the OAuth round trip, read once after the app is ready. */
export const FUGUE_CONTENT_STUDIO_OPEN_AFTER_SIGN_IN_FLAG = 'fugue-content:open-studio-after-sign-in'

type FlagStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

function defaultStorage(): FlagStorage | null {
  try {
    return import.meta.client
      ? window.sessionStorage
      : null
  } catch {
    // Storage can throw (blocked cookies, private modes) — treat as unavailable.
    return null
  }
}

export function markStudioOpenAfterSignIn(storage: FlagStorage | null = defaultStorage()): void {
  try {
    storage?.setItem(FUGUE_CONTENT_STUDIO_OPEN_AFTER_SIGN_IN_FLAG, '1')
  } catch {
    // Non-fatal — the editor can still be opened by hand.
  }
}

/** Read and always clear the flag. Returns whether it was set. */
export function consumeStudioOpenAfterSignInFlag(storage: FlagStorage | null = defaultStorage()): boolean {
  if (!storage)
    return false

  try {
    const wasSet = storage.getItem(FUGUE_CONTENT_STUDIO_OPEN_AFTER_SIGN_IN_FLAG) !== null
    storage.removeItem(FUGUE_CONTENT_STUDIO_OPEN_AFTER_SIGN_IN_FLAG)
    return wasSet
  } catch {
    return false
  }
}

/** True only when the flag was set AND the editor session cookie is present. The flag is cleared either way. */
export function shouldOpenStudioAfterSignIn(
  sessionCheckCookie: unknown,
  storage: FlagStorage | null = defaultStorage()
): boolean {
  const flagged = consumeStudioOpenAfterSignInFlag(storage)
  return flagged && isFugueContentStudioSessionCheck(sessionCheckCookie)
}
