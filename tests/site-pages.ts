import { readdirSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

const distDirectory = join(import.meta.dirname, '..', 'dist')

function listHtmlFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = join(directory, entry.name)
    if (entry.isDirectory()) return listHtmlFiles(entryPath)
    return entry.name.endsWith('.html') ? [entryPath] : []
  })
}

export function builtPagePaths(): string[] {
  return listHtmlFiles(distDirectory)
    .map((file) => '/' + relative(distDirectory, file).split(sep).join('/').replace(/(^|\/)index\.html$/, '$1'))
    .filter((pagePath) => !pagePath.endsWith('404.html'))
    .sort()
}
