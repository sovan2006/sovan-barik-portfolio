import { useEffect, useRef, useState } from 'react'
import type { ProjectPreview } from '@/portfolio-data'

export function useResponsiveIframe(viewport: ProjectPreview['viewport'], expanded: boolean) {
  const stage = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const element = stage.current
    if (!element) return
    const measure = () => setWidth(element.clientWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return {
    stage,
    stageStyle: expanded ? undefined : { aspectRatio: `${viewport.width} / ${viewport.height}` },
    frameStyle: expanded ? { width: '100%', height: '100%' } : {
      width: viewport.width,
      height: viewport.height,
      transform: `scale(${width / viewport.width})`,
      transformOrigin: 'top left',
    },
  }
}
