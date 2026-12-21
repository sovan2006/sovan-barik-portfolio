import { z } from 'zod'
import { credentials, education, experience, profile, projectFilters, projects, skills } from '../portfolio-data.ts'

const line = z.string().trim().min(1).max(200)
const prose = z.string().trim().min(1).max(3000)
const optionalLine = z.string().trim().max(200)
const approvedPhotos = new Map(projects.flatMap(project => [project.photo, project.context?.photo, ...(project.extra?.map(item => item.photo) ?? [])])
  .concat(experience.map(job => job.photo)).flatMap(asset => asset ? [[asset.src, asset.srcSet] as const] : []))
const secureURL = z.url({ protocol: /^https$/ }).max(800).refine(input => {
  const url = new URL(input)
  return !url.username && !url.password
})
const publicAsset = z.string().regex(/^\/portfolio\/[a-zA-Z0-9/_-]+\.(?:webp|png|jpg|jpeg|pdf|docx)$/)
  .refine(value => !value.includes('//'), 'Use an approved portfolio asset path.')
const photo = z.strictObject({ src: publicAsset, alt: line, srcSet: z.string().max(500) })
  .refine(asset => approvedPhotos.get(asset.src) === asset.srcSet, { path: ['srcSet'], message: 'Use the matching paths from an approved bundled asset.' })
const credit = z.enum(['education', 'suvidha', 'vision', 'leaf'])
const preview = z.strictObject({
  viewport: z.strictObject({ width: z.number().int().min(1024).max(1920), height: z.number().int().min(600).max(1200) }),
  embedding: z.enum(['allowed', 'blocked']), delay: z.number().min(-15).max(15),
})
const trustedFrames = new Set(projects.flatMap(project => project.preview && project.demo ? [new URL(project.demo).origin] : []))
const items = z.array(line).min(1).max(24)
export const projectSlug = z.string().min(3).max(96).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
export const projectSchema = z.strictObject({
  slug: projectSlug, shortName: line, title: line, category: line,
  filters: z.array(z.enum(projectFilters.slice(1) as unknown as readonly ['Generative AI', 'NLP', 'Computer Vision', 'Deep Learning', 'Machine Learning'])).max(5),
  photo, context: z.strictObject({ photo, caption: line, credit: credit.optional() }).optional(),
  extra: z.array(z.strictObject({ photo, caption: line })).max(8).optional(),
  archived: z.boolean().optional(), featured: z.boolean().optional(), galleryCategory: line.optional(),
  summary: prose, metric: line, stack: items, problem: prose, objective: prose, architecture: items,
  pipeline: prose, features: items, evaluation: prose, deployment: prose, limitations: prose,
  github: secureURL.refine(value => new URL(value).hostname === 'github.com', 'Use a GitHub repository URL.'),
  demo: secureURL.optional(), demoStatus: z.literal('unverified').optional(), preview: preview.optional(),
  caseStudy: z.strictObject({ audience: prose, dataset: prose, decision: prose, next: prose,
    scores: z.strictObject({ split: line, values: z.array(z.strictObject({ label: line, percent: z.number().min(0).max(100) })).min(1).max(8) }).optional(),
  }),
}).refine(project => !project.preview || (!!project.demo && trustedFrames.has(new URL(project.demo).origin) && !project.demoStatus),
  { path: ['preview'], message: 'Embedding is limited to the existing trusted demo origins. Other demos can still be linked.' })
  .refine(project => !project.archived || (!project.demo && !project.preview), { path: ['demo'], message: 'Archived deployments should not advertise a live URL.' })

const knownDocs = new Set(experience.flatMap(job => job.documents.map(([, filename]) => filename)))
const documentName = z.string().refine(value => knownDocs.has(value as typeof experience[number]['documents'][number][1]), 'Select an existing approved attachment.')
const document = z.union([z.tuple([line, documentName]), z.tuple([line, documentName, z.strictObject({ width: z.number().int().positive(), height: z.number().int().positive() })])])
const profileSchema = z.strictObject({
  name: z.literal(profile.name), role: line, location: line, email: z.email().max(254), phone: optionalLine,
  portrait: z.literal(profile.portrait), portraitArtwork: z.literal(profile.portraitArtwork), portraitAlt: line, intro: prose, summary: prose,
  video: z.literal(''), videoPoster: z.literal(''), videoCaptions: z.literal(''),
  resume: z.literal(profile.resume), socials: z.array(z.tuple([line, secureURL])).max(10),
})
export const contentSchemas = {
  settings: profileSchema,
  experience: z.array(z.strictObject({ company: line, role: line, dates: line, details: z.array(prose).min(1).max(16), photo, photoCaption: line, documents: z.array(document).max(12) })).max(35),
  education: z.array(line).min(1).max(12),
  skills: z.array(z.tuple([line, items])).max(25),
  certifications: z.array(z.tuple([line, line, line])).max(35),
}
export type ContentSection = keyof typeof contentSchemas
export type PortfolioContent = { [K in ContentSection]: z.infer<(typeof contentSchemas)[K]> }
export const defaultContent: PortfolioContent = {
  settings: contentSchemas.settings.parse(profile),
  experience: contentSchemas.experience.parse(experience),
  education: contentSchemas.education.parse(education),
  skills: contentSchemas.skills.parse(skills),
  certifications: contentSchemas.certifications.parse(credentials),
}
export const contentSections = ['settings', 'experience', 'education', 'skills', 'certifications'] as const
