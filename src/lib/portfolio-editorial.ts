import { unstable_cache } from 'next/cache'
import { getPool } from './portfolio-db'
import { projects, type Project } from '@/portfolio-data'
import { defaultContent, type ContentSection, type PortfolioContent } from './editorial-schema'

export const editorialTag = 'portfolio-editorial'
export type Catalog = { projects: readonly Project[]; content: PortfolioContent }
export const baselineCatalog: Catalog = { projects, content: defaultContent }

const publishedCatalog = unstable_cache(async (): Promise<Catalog> => {
  const pool = getPool()
  const [projectRows, contentRows] = await Promise.all([
    pool.query<{ published: Project }>('SELECT published FROM portfolio_projects WHERE published IS NOT NULL AND archived_at IS NULL ORDER BY display_order, slug'),
    pool.query<{ section: ContentSection; published: unknown }>('SELECT section, published FROM portfolio_content'),
  ])
  return {
    projects: projectRows.rows.map(row => row.published),
    content: { ...defaultContent, ...Object.fromEntries(contentRows.rows.map(row => [row.section, row.published])) },
  }
}, ['portfolio-editorial-v1'], { tags: [editorialTag], revalidate: 60 })

const bundledCatalog = unstable_cache(async () => baselineCatalog, ['portfolio-editorial-bundled-v1'], { tags: [editorialTag], revalidate: 60 })

export function getPublicCatalog() {
  // The original portfolio remains available in Make with no database configured.
  // A configured but broken database is not silently replaced with stale draft defaults.
  return process.env.DATABASE_URL && process.env.PORTFOLIO_BOOTSTRAP_BUILD !== '1' ? publishedCatalog() : bundledCatalog()
}
