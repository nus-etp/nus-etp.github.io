import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const privacySectionSchema = z.object({
  heading: z.string().min(1),
  items: z.array(z.string().min(1)).min(1),
})

const privacyPolicySchema = z.object({
  lastUpdated: z.coerce.date(),
  intro: z.string().min(1),
  sections: z.array(privacySectionSchema).min(1),
  contact: z.object({
    team: z.string().min(1),
    email: z.email(),
  }),
})

const projectSchema = z
  .object({
    name: z.string().min(1),
    summary: z.string().min(1).max(200),
    kind: z.string().min(1),
    audience: z.string().min(1),
    status: z.enum(['live', 'beta', 'retired']),
    published: z.coerce.date(),
    copyReview: z.enum(['draft', 'approved']),
    links: z.array(z.object({ label: z.string().min(1), url: z.url() })).default([]),
    handlesUserData: z.boolean(),
    privacy: privacyPolicySchema.optional(),
  })
  .refine((project) => project.handlesUserData === (project.privacy !== undefined), {
    message: 'set handlesUserData: true together with a privacy policy, or neither',
    path: ['privacy'],
  })

const reservedProjectIds = new Set(['404'])

export const collections = {
  projects: defineCollection({
    loader: glob({
      pattern: '*.md',
      base: './src/content/projects',
      generateId: ({ entry }) => {
        const projectId = entry.replace(/\.md$/, '')
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(projectId) || reservedProjectIds.has(projectId)) {
          throw new Error(`Project file name must be a lowercase-hyphenated slug: ${entry}`)
        }
        return projectId
      },
    }),
    schema: projectSchema,
  }),
}
