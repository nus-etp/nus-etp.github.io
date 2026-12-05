import type { APIRoute } from 'astro'
import { getProjects, projectPath } from '../lib/projects'
import { requireSiteUrl } from '../lib/site'
import { escapeXml, xmlResponse } from '../lib/xml'

export const GET: APIRoute = async ({ site }) => {
  const siteUrl = requireSiteUrl(site)
  const projects = await getProjects()

  const items = projects.map((project) => {
    const link = new URL(projectPath(project), siteUrl).href
    return [
      '    <item>',
      `      <title>${escapeXml(project.data.name)}</title>`,
      `      <link>${escapeXml(link)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
      `      <pubDate>${project.data.published.toUTCString()}</pubDate>`,
      `      <description>${escapeXml(project.data.summary)}</description>`,
      '    </item>',
    ].join('\n')
  })

  const feed = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    '    <title>NUSX Labs</title>',
    `    <link>${escapeXml(siteUrl.href)}</link>`,
    `    <atom:link href="${escapeXml(new URL('/rss.xml', siteUrl).href)}" rel="self" type="application/rss+xml" />`,
    '    <description>New projects from NUSX Labs.</description>',
    '    <language>en-sg</language>',
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n')

  return xmlResponse(feed, 'application/rss+xml')
}
