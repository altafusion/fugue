import type { BrowserContext, Page } from '@playwright/test'
import { expect, test } from '@playwright/test'

const BASE = 'http://localhost:8001'
const FLAG = 'fugue-content:open-studio-after-sign-in'
const SETTLE_MS = 2000

/**
 * The static preview has no Studio server, so these specs fake the two things the client needs:
 * the `studio-session-check` cookie plus `/__nuxt_studio/auth/session`, and a `window.useStudioHost`
 * stub (the real host would need GitHub). That exercises the real mount path in `studio-mount.ts`
 * and the plugin's flag logic, not Studio itself or the OAuth round trip.
 */
async function signInAsEditor(context: BrowserContext, page: Page) {
  await context.addCookies([{ name: 'studio-session-check', value: 'true', url: BASE }])
  await page.route('**/__nuxt_studio/auth/session', route => route.fulfill({
    json: { user: { email: 'editor@example.com', name: 'Editor' } },
  }))
  await page.addInitScript(() => {
    (window as unknown as { useStudioHost: () => object }).useStudioHost = () => ({})
  })
}

/** Set the post-sign-in flag on the first document only, so a later reload does not re-seed it. */
async function seedFlagOnce(page: Page) {
  await page.addInitScript((flag) => {
    if (sessionStorage.getItem('e2e-seeded'))
      return

    sessionStorage.setItem('e2e-seeded', '1')
    sessionStorage.setItem(flag, '1')
  }, FLAG)
}

test.describe('studio open after sign-in', () => {
  test('mounts exactly one nuxt-studio when cookie and flag are set, and consumes the flag', async ({ page, context }) => {
    await signInAsEditor(context, page)
    await seedFlagOnce(page)

    await page.goto(`${BASE}/`)

    await expect(page.locator('nuxt-studio')).toHaveCount(1, { timeout: 15_000 })
    // A duplicate append would land shortly after the first one.
    await page.waitForTimeout(SETTLE_MS)
    await expect(page.locator('nuxt-studio')).toHaveCount(1)
    expect(await page.evaluate(flag => sessionStorage.getItem(flag), FLAG)).toBeNull()
  })

  test('a plain reload does not reopen Studio', async ({ page, context }) => {
    await signInAsEditor(context, page)
    await seedFlagOnce(page)

    await page.goto(`${BASE}/`)
    await expect(page.locator('nuxt-studio')).toHaveCount(1, { timeout: 15_000 })

    await page.reload()
    await page.waitForTimeout(SETTLE_MS)
    await expect(page.locator('nuxt-studio')).toHaveCount(0)
  })

  test('does not open without the flag, even with a session cookie', async ({ page, context }) => {
    await signInAsEditor(context, page)

    await page.goto(`${BASE}/`)
    await page.waitForTimeout(SETTLE_MS)
    await expect(page.locator('nuxt-studio')).toHaveCount(0)
  })

  test('clears the flag but does not open without the session cookie', async ({ page }) => {
    await seedFlagOnce(page)

    await page.goto(`${BASE}/`)
    await page.waitForTimeout(SETTLE_MS)
    await expect(page.locator('nuxt-studio')).toHaveCount(0)
    expect(await page.evaluate(flag => sessionStorage.getItem(flag), FLAG)).toBeNull()
  })
})
