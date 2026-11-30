/**
 * Open the Nuxt Studio UI after the official `nuxt-studio` client plugin has initialized
 * `window.useStudioHost`. Do not import `host.dev` here — that bypasses Nuxt transforms and
 * breaks on CJS deps (debug, extend, slugify, …).
 */

import { ensureStudioActivation } from '../../lib/studio-activation-gated.js'

export function isNuxtStudioMounted(): boolean {
  return import.meta.client && !!document.querySelector('nuxt-studio')
}

function isStudioHostReady(): boolean {
  return typeof (window as Window & { useStudioHost?: () => unknown }).useStudioHost === 'function'
}

async function waitForStudioHost(timeoutMs = 8000): Promise<boolean> {
  if (isStudioHostReady())
    return true

  const deadline = Date.now() + timeoutMs
  while (Date.now() < deadline) {
    await new Promise(resolve => setTimeout(resolve, 50))
    if (isStudioHostReady())
      return true
  }

  return isStudioHostReady()
}

async function ensureStudioHostReady(): Promise<boolean> {
  if (isStudioHostReady())
    return true

  if (!import.meta.client)
    return false

  await ensureStudioActivation()
  return waitForStudioHost()
}

let mountInFlight: Promise<boolean> | null = null

async function runMountNuxtStudioClient(): Promise<boolean> {
  const config = useRuntimeConfig().public.studio
  if (!config?.repository)
    return false

  if (!await ensureStudioHostReady()) {
    console.warn(
      '[fugue-content-site] Nuxt Studio host is not ready. Look for errors from the nuxt-studio plugin above, then reload. In dev press ⌘. / Ctrl+.'
    )
    return false
  }

  try {
    await import('nuxt-studio/app')

    // Another caller may have mounted while the import was pending; never append a second element.
    if (!isNuxtStudioMounted())
      document.body.appendChild(document.createElement('nuxt-studio'))

    return isNuxtStudioMounted()
  } catch (error) {
    console.error('[fugue-content-site] Failed to open Nuxt Studio UI:', error)
    return false
  }
}

/**
 * Attach `<nuxt-studio>` when the host is ready (nuxt-studio `studio.client` plugin).
 * Single-flight: concurrent callers share one in-flight attempt, and the mounted check is
 * repeated right before `appendChild`, so two calls can never append two elements.
 */
export function mountNuxtStudioClient(): Promise<boolean> {
  if (!import.meta.client)
    return Promise.resolve(false)

  if (isNuxtStudioMounted())
    return Promise.resolve(true)

  mountInFlight ??= runMountNuxtStudioClient().finally(() => {
    mountInFlight = null
  })

  return mountInFlight
}
