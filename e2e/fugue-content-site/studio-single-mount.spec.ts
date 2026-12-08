import type { BrowserContext, Page } from '@playwright/test'
import { expect, test } from '@playwright/test'

const BASE = 'http://localhost:8001'
const SETTLE_MS = 2000

/**
 * Regression guard for the Studio freeze: two `<nuxt-studio>` elements on one host froze the editor.
 * The static preview has no Studio server, so the session endpoint is mocked; nuxt-studio's own
 * activation then runs for real and appends its element. This does not cover the OAuth round trip.
 *
 * Needs the production preview, NOT `nuxt dev`: in dev, Studio activates from the `studio-dev-auth` cookie and never
 * reads the session cookie or route mocked here. Run it with `pnpm test:e2e:chromium -- e2e/fugue-content-site/studio-single-mount.spec.ts`
 * (builds and serves the preview itself), or point PLAYWRIGHT_BASE_URL at a running preview.
 */
async function signInAsEditor(context: BrowserContext, page: Page) {
  await context.addCookies([{ name: 'studio-session-check', value: 'true', url: BASE }])
  await page.route('**/__nuxt_studio/auth/session', route => route.fulfill({
    json: { user: { email: 'editor@example.com', name: 'Editor' } },
  }))
}

test.describe('studio single mount', () => {
  test.beforeAll(async ({ request }) => {
    const html = await (await request.get(`${BASE}/`)).text()
    if (html.includes('/@vite/client'))
      throw new Error(`${BASE} is a Nuxt dev server. These specs need the production preview; see the note at the top of this file.`)
  })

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
