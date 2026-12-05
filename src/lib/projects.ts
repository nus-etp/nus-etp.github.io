import { getCollection, type CollectionEntry } from 'astro:content'

export type Project = CollectionEntry<'projects'>

export async function getProjects(): Promise<Project[]> {
  const projects = await getCollection('projects')
  return projects.sort(
    (first, second) =>
      second.data.published.getTime() - first.data.published.getTime() || first.id.localeCompare(second.id),
  )
}

export function projectPath(project: Project): string {
  return `/${project.id}/`
}

export function privacyPath(project: Project): string | null {
  return project.data.privacy ? `/${project.id}/privacy/` : null
}
