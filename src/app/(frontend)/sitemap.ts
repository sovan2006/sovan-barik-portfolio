import type { MetadataRoute } from 'next'
import { articles, navigation, projects } from '@/portfolio-data'
import { parsePortfolioOrigin } from '@/lib/portfolio-origin'

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = parsePortfolioOrigin(process.env.NEXT_PUBLIC_SITE_URL)
  if (!origin) return []
  const paths = [...navigation.map(([, url]) => url), ...projects.map(project => `/projects/${project.slug}`), ...articles.map(([slug]) => `/blogs/${slug}`)]
  return paths.map(path => ({ url: new URL(path, origin).href }))
}
