import Portfolio from '@/components/portfolio'
import { getPublicCatalog } from '@/lib/portfolio-editorial'

export const revalidate = 60

export default async function HomePage() {
  return <Portfolio path="/" catalog={await getPublicCatalog()} />
}
