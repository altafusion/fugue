import type { BrowserContext, Page } from '@playwright/test'
import { expect, test } from '@playwright/test'

const BASE = 'http://localhost:8001'
const SETTLE_MS = 2000

/**
 * Regression guard for the Studio freeze: two `<nuxt-studio>` elements on one host froze the editor.
 * The static preview has no Studio server, so the session endpoint is mocked; nuxt-studio's own
 * activation then runs for real and appends its element. This does not cover the OAuth round trip.
 */
async function signInAsEditor(context: BrowserContext, page: Page) {
  await context.addCookies([{ name: 'studio-session-check', value: 'true', url: BASE }])
  await page.route('**/__nuxt_studio/auth/session', route => route.fulfill({
    json: { user: { email: 'editor@example.com', name: 'Editor' } },
  }))
}

test.describe('studio single mount', () => {
  test('a signed-in load mounts exactly one nuxt-studio', async ({ page, context }) => {
    await signInAsEditor(context, page)
    await page.goto(`${BASE}/`)

    await expect(page.locator('nuxt-studio')).toHaveCount(1, { timeout: 15_000 })
    // A duplicate append would land shortly after the first one.
    await page.waitForTimeout(SETTLE_MS)
    await expect(page.locator('nuxt-studio')).toHaveCount(1)
  })

  test('a reload still leaves exactly one nuxt-studio', async ({ page, context }) => {
    await signInAsEditor(context, page)
    await page.goto(`${BASE}/`)
    await expect(page.locator('nuxt-studio')).toHaveCount(1, { timeout: 15_000 })

    await page.reload()
    await expect(page.locator('nuxt-studio')).toHaveCount(1, { timeout: 15_000 })
    await page.waitForTimeout(SETTLE_MS)
    await expect(page.locator('nuxt-studio')).toHaveCount(1)
  })

  test('no session cookie mounts nothing', async ({ page }) => {
    await page.goto(`${BASE}/`)
    await page.waitForTimeout(SETTLE_MS)
    await expect(page.locator('nuxt-studio')).toHaveCount(0)
  })
})
