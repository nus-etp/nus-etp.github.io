export function requireSiteUrl(site: URL | undefined): URL {
  if (!site) throw new Error('Set `site` in astro.config.mjs')
  return site
}
