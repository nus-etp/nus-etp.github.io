import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { builtPagePaths } from './site-pages'

const siteOrigin = 'https://labs.nusx.edu.sg'
const distDirectory = join(import.meta.dirname, '..', 'dist')
const projectDetailPattern = /^\/[a-z0-9-]+\/$/

function readBuiltFile(name: string): string {
  return readFileSync(join(distDirectory, name), 'utf8')
}

function tagValues(xml: string, tagName: string): string[] {
  return [...xml.matchAll(new RegExp(`<${tagName}>([^<]+)</${tagName}>`, 'g'))].map((match) => match[1])
}

const projectPaths = builtPagePaths().filter((pagePath) => projectDetailPattern.test(pagePath))

test('at least one project page is built', () => {
  expect(projectPaths.length).toBeGreaterThan(0)
})

test('sitemap lists exactly the built pages', () => {
  const sitemapUrls = tagValues(readBuiltFile('sitemap.xml'), 'loc').sort()
  const expectedUrls = builtPagePaths().map((pagePath) => `${siteOrigin}${pagePath}`).sort()
  expect(sitemapUrls).toEqual(expectedUrls)
})

test('RSS feed has one item per project', () => {
  const feed = readBuiltFile('rss.xml')
  expect(feed).toMatch(/^<\?xml version="1.0" encoding="UTF-8"\?>\n<rss version="2.0"/)
  const itemLinks = tagValues(feed, 'link').filter((link) => link !== `${siteOrigin}/`).sort()
  expect(itemLinks).toEqual(projectPaths.map((projectPath) => `${siteOrigin}${projectPath}`).sort())
})

test('home page lists every project', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const listedPaths = await page
    .locator('#projects .project-card h3 a')
    .evaluateAll((anchors) => anchors.map((anchor) => anchor.getAttribute('href')))
  expect([...listedPaths].sort()).toEqual([...projectPaths].sort())
})

for (const projectPath of projectPaths) {
  test(`${projectPath} links to its privacy policy exactly when one is built`, async ({ page }) => {
    const response = await page.goto(projectPath, { waitUntil: 'domcontentloaded' })
    expect(response?.status()).toBe(200)
    const privacyPagePath = `${projectPath}privacy/`
    const hasPrivacyPage = builtPagePaths().includes(privacyPagePath)
    await expect(page.locator(`a[href="${privacyPagePath}"]`)).toHaveCount(hasPrivacyPage ? 1 : 0)
  })
}
