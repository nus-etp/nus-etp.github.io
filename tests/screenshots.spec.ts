import { expect, test } from '@playwright/test'
import { builtPagePaths } from './site-pages'

const viewportWidths = [400, 1280]

for (const pagePath of builtPagePaths()) {
  for (const width of viewportWidths) {
    test(`screenshot ${pagePath} at ${width}px`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: 900 })
      const response = await page.goto(pagePath, { waitUntil: 'networkidle' })
      expect(response?.status()).toBe(200)
      await page.evaluate(() => document.fonts.ready)

      const horizontalOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(horizontalOverflow, 'page must not scroll horizontally').toBeLessThanOrEqual(0)

      const slug = pagePath === '/' ? 'home' : pagePath.replace(/^\/|\/$/g, '').replaceAll('/', '--')
      const screenshot = await page.screenshot({
        fullPage: true,
        path: testInfo.outputPath(`${slug}-${width}.png`),
      })
      await testInfo.attach(`${slug}-${width}px`, { body: screenshot, contentType: 'image/png' })
    })
  }
}
