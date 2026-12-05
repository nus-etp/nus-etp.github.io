import type { APIRoute } from 'astro'
import { getProjects, privacyPath, projectPath } from '../lib/projects'
import { requireSiteUrl } from '../lib/site'
import { escapeXml, xmlResponse } from '../lib/xml'

export const GET: APIRoute = async ({ site }) => {
  const siteUrl = requireSiteUrl(site)
  const projects = await getProjects()

  const pagePaths = [
    '/',
    ...projects.flatMap((project) => [projectPath(project), privacyPath(project)]).filter((path) => path !== null),
  ]

  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...pagePaths.map((path) => `  <url><loc>${escapeXml(new URL(path, siteUrl).href)}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n')

  return xmlResponse(sitemap, 'application/xml')
}
