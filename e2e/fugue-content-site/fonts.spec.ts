import { expect, test } from '@playwright/test'

// A site declares `fonts.families` in nuxt.config.ts. If @nuxt/fonts is not registered, nothing reads them:
// computed font-family still says "Noto Sans" but no @font-face is emitted and the system font is used silently.
test.describe('fugue-content-site fonts', () => {
  test('emits @font-face for the declared families', async ({ page }) => {
    await page.goto('http://localhost:8001/')
    await page.evaluate(() => document.fonts.ready)
    const families = await page.evaluate(() => [...document.fonts].map(f => f.family.replace(/["']/g, '')))
    expect(families.length, 'document.fonts is empty: no @font-face emitted').toBeGreaterThan(0)
    expect(families.some(f => f.includes('Noto Sans'))).toBe(true)
  })
})
