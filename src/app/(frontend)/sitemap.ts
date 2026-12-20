import type { MetadataRoute } from 'next'
import { articles, navigation, projects } from '@/portfolio-data'

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = process.env.NEXT_PUBLIC_SITE_URL || process.env.FIGMA_PUBLIC_URL
  if (!origin) return []
  const paths = [...navigation.map(([, url]) => url), ...projects.map(project => `/projects/${project.slug}`), ...articles.map(([slug]) => `/blogs/${slug}`)]
  return paths.map(path => ({ url: new URL(path, origin).href }))
}
