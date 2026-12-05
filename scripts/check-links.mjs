import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'

const siteOrigin = 'https://labs.nusx.edu.sg'
const pathsServedByOtherRepositories = ['/hermenaut/']
const distDirectory = resolve(process.argv[2] ?? 'dist')
const referencePattern = /\s(?:href|src)\s*=\s*["']([^"']+)["']/gi
const srcsetPattern = /\ssrcset\s*=\s*["']([^"']+)["']/gi
const idPattern = /\s(?:id|name)\s*=\s*["']([^"']+)["']/gi

function listHtmlFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = join(directory, entry.name)
    if (entry.isDirectory()) return listHtmlFiles(entryPath)
    return entry.name.endsWith('.html') ? [entryPath] : []
  })
}

function pageUrlFor(htmlFile) {
  const relativePath = relative(distDirectory, htmlFile).split(sep).join('/')
  return new URL(relativePath.replace(/(^|\/)index\.html$/, '$1'), `${siteOrigin}/`)
}

function collectReferences(html) {
  const references = [...html.matchAll(referencePattern)].map((match) => match[1])
  for (const match of html.matchAll(srcsetPattern)) {
    for (const candidate of match[1].split(',')) {
      const candidateUrl = candidate.trim().split(/\s+/)[0]
      if (candidateUrl) references.push(candidateUrl)
    }
  }
  return references
}

function decodeEntities(value) {
  return value.replaceAll('&amp;', '&')
}

function resolveTargetFile(pathname) {
  const localPath = join(distDirectory, decodeURIComponent(pathname))
  if (!localPath.startsWith(distDirectory)) return null
  const candidates = pathname.endsWith('/')
    ? [join(localPath, 'index.html')]
    : [localPath, join(localPath, 'index.html'), `${localPath}.html`]
  return candidates.find((candidate) => existsSync(candidate) && statSync(candidate).isFile()) ?? null
}

function idsIn(htmlFile, cache) {
  if (!cache.has(htmlFile)) {
    const html = readFileSync(htmlFile, 'utf8')
    cache.set(htmlFile, new Set([...html.matchAll(idPattern)].map((match) => match[1])))
  }
  return cache.get(htmlFile)
}

function checkSite() {
  const htmlFiles = listHtmlFiles(distDirectory)
  const idCache = new Map()
  const problems = []
  let checkedCount = 0

  for (const htmlFile of htmlFiles) {
    const pageUrl = pageUrlFor(htmlFile)
    const html = readFileSync(htmlFile, 'utf8')
    for (const rawReference of collectReferences(html)) {
      const reference = decodeEntities(rawReference)
      let targetUrl
      try {
        targetUrl = new URL(reference, pageUrl)
      } catch {
        problems.push(`${relative(distDirectory, htmlFile)}: unparseable link ${reference}`)
        continue
      }
      if (targetUrl.origin !== siteOrigin) continue
      if (pathsServedByOtherRepositories.some((prefix) => targetUrl.pathname.startsWith(prefix))) continue
      checkedCount += 1
      const targetFile = resolveTargetFile(targetUrl.pathname)
      if (!targetFile) {
        problems.push(`${relative(distDirectory, htmlFile)}: broken link ${reference}`)
        continue
      }
      const fragment = decodeURIComponent(targetUrl.hash.slice(1))
      if (fragment && targetFile.endsWith('.html') && !idsIn(targetFile, idCache).has(fragment)) {
        problems.push(`${relative(distDirectory, htmlFile)}: missing anchor ${reference}`)
      }
    }
  }

  return { pageCount: htmlFiles.length, checkedCount, problems }
}

const { pageCount, checkedCount, problems } = checkSite()

if (pageCount === 0) {
  console.error(`No HTML files found in ${distDirectory}`)
  process.exit(1)
}

if (problems.length > 0) {
  console.error(problems.join('\n'))
  console.error(`\n${problems.length} broken internal link(s) across ${pageCount} page(s)`)
  process.exit(1)
}

console.log(`Checked ${checkedCount} internal link(s) across ${pageCount} page(s): all resolve`)
