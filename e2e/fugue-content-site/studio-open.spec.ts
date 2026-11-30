import { expect, test } from '@playwright/test'

const BASE = 'http://localhost:8001'

// The static preview has no Studio server, so this only exercises the client mount path:
// cookie + flag present on load must never produce more than one <nuxt-studio>.
test.describe('studio open after sign-in', () => {
  test('mounts at most one nuxt-studio element when cookie and flag are set', async ({ page, context }) => {
    await context.addCookies([{ name: 'studio-session-check', value: 'true', url: BASE }])
    await page.addInitScript(() => {
      sessionStorage.setItem('fugue-content:open-studio-after-sign-in', '1')
    })

    await page.goto(`${BASE}/`)
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(3000)

    expect(await page.locator('nuxt-studio').count()).toBeLessThanOrEqual(1)
    // The flag is consumed on ready and must not survive to re-open on a later load.
    expect(await page.evaluate(() => sessionStorage.getItem('fugue-content:open-studio-after-sign-in'))).toBeNull()
  })
})
