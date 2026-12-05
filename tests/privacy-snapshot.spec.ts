import { expect, test } from '@playwright/test'

const privacyPath = '/plaud-team-sync/privacy/'

test('Plaud Team Sync privacy policy text is unchanged', async ({ page }) => {
  const response = await page.goto(privacyPath)
  expect(response?.status()).toBe(200)
  expect(new URL(page.url()).pathname).toBe(privacyPath)

  const title = await page.title()
  const bodyText = await page.locator('body').innerText()
  const links = await page
    .locator('body a[href]')
    .evaluateAll((anchors) => anchors.map((anchor) => `${anchor.textContent?.trim()} -> ${anchor.getAttribute('href')}`))

  const snapshot = [`TITLE: ${title}`, '', bodyText.trim(), '', 'LINKS:', ...links, ''].join('\n')
  expect(snapshot).toMatchSnapshot('plaud-team-sync-privacy.txt')
})
