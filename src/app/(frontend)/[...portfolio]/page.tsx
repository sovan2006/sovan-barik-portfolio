import type { Metadata, ResolvingMetadata } from 'next'
import { notFound } from 'next/navigation'
import Portfolio from '@/components/portfolio'
import { articleCovers, articles, navigation, profile, projects } from '@/portfolio-data'
import { getPublicCatalog } from '@/lib/portfolio-editorial'

export const dynamicParams = false
export const revalidate = 60
type Props = { params: Promise<{ portfolio: string[] }> }

const pageDescriptions: Record<string, string> = {
  '/about': 'Meet Sovan Barik, an AI/ML engineer. Explore his technical skills, internships, education, credentials, and résumé.',
  '/services': 'Explore Sovan Barik’s work in applied machine learning, generative AI, computer vision, and Python and FastAPI development.',
  '/projects': `Explore ${projects.length} AI/ML engineering case studies by Sovan Barik, from RAG and NLP to computer vision and forecasting.`,
  '/blogs': 'Read Sovan Barik’s technical notes on trustworthy RAG, API design, model evaluation, and building reliable applications.',
  '/contact': 'Contact Sovan Barik about AI/ML engineering roles, generative AI development, and project collaboration.',
}

const entries = [
  ...navigation.slice(1).map(([name, url]) => ({ name, url, description: pageDescriptions[url], image: undefined })),
  ...projects.map(project => ({ name: project.title, url: `/projects/${project.slug}`, description: project.summary, image: project.photo })),
  ...articles.map(([slug, name, , body]) => ({ name, url: `/blogs/${slug}`, description: body, image: articleCovers[slug] })),
]

export function generateStaticParams() {
  return entries.map(entry => ({ portfolio: entry.url.slice(1).split('/') }))
}

export async function generateMetadata({ params }: Props, parent: ResolvingMetadata): Promise<Metadata> {
  const path = `/${(await params).portfolio.join('/')}`
  const original = entries.find(item => item.url === path)
  if (!original) return {}
  const current = path.startsWith('/projects/') ? (await getPublicCatalog()).projects.find(project => path === `/projects/${project.slug}`) : undefined
  const entry = current ? { ...original, name: current.title, description: current.summary, image: current.photo } : original
  if (!entry) return {}
  const inherited = await parent
  const title = `${entry.name} — ${profile.name}`
  const images = entry.image ? [{ url: entry.image.src, alt: entry.image.alt, width: 1600, height: 960 }] : (inherited.openGraph?.images ?? [])
  return {
    title: entry.name,
    description: entry.description,
    alternates: { canonical: entry.url },
    openGraph: { title, description: entry.description, url: entry.url, siteName: inherited.openGraph?.siteName, type: 'website', images },
    twitter: { card: 'summary_large_image', title, description: entry.description, images },
  }
}

export default async function PortfolioPage({ params }: Props) {
  const path = `/${(await params).portfolio.join('/')}`
  if (!entries.some(item => item.url === path)) notFound()
  const catalog = await getPublicCatalog()
  if (path.startsWith('/projects/') && !catalog.projects.some(project => path === `/projects/${project.slug}`)) notFound()
  return <Portfolio path={path} catalog={catalog} />
}
