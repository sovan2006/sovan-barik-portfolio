import Portfolio from '@/components/portfolio'
import { baselineCatalog } from '@/lib/portfolio-editorial'

export default function NotFound() {
  return <Portfolio path="/404" catalog={baselineCatalog} />
}
