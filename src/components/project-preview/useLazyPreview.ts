import { useEffect, useId, useRef, useState, useSyncExternalStore, type RefObject } from 'react'

const maxFrames = 2
const candidates = new Map<string, { priority: number; order: number }>()
const listeners = new Set<() => void>()
let order = 0
let granted = new Set<string>()

function rebalance() {
  granted = new Set(
    [...candidates.entries()]
      .sort(([, a], [, b]) => b.priority - a.priority || (a.priority >= 3 ? b.order - a.order : a.order - b.order))
      .slice(0, maxFrames)
      .map(([id]) => id),
  )
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function useLazyPreview({
  anchor, enabled, interactive, expanded,
}: {
  anchor: RefObject<HTMLDivElement | null>
  enabled: boolean
  interactive: boolean
  expanded: boolean
}) {
  const id = useId()
  const [desktop, setDesktop] = useState(false)
  const [near, setNear] = useState(false)
  const [retained, setRetained] = useState(false)
  const hasLoaded = useRef(false)
  const allowed = useSyncExternalStore(subscribe, () => granted.has(id), () => false)

  useEffect(() => {
    const element = anchor.current
    if (!element || !enabled) return
    const query = matchMedia('(min-width: 768px)')
    const update = () => setDesktop(query.matches)
    update()
    query.addEventListener('change', update)
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), {
      rootMargin: '120px 0px',
    })
    observer.observe(element)
    return () => { observer.disconnect(); query.removeEventListener('change', update) }
  }, [anchor, enabled])

  useEffect(() => {
    if (allowed) {
      hasLoaded.current = true
      const frame = requestAnimationFrame(() => setRetained(true))
      return () => cancelAnimationFrame(frame)
    }
  }, [allowed])

  useEffect(() => {
    if (near || !retained || expanded) return
    const timer = window.setTimeout(() => setRetained(false), 12_000)
    return () => window.clearTimeout(timer)
  }, [near, retained, expanded])

  const priority = !enabled ? 0
    : expanded ? 4
    : interactive && (near || retained || !hasLoaded.current) ? 3
    : desktop && near ? 2
    : desktop && retained ? 1
    : 0

  useEffect(() => {
    if (!priority) return
    candidates.set(id, { priority, order: ++order })
    rebalance()
    return () => { candidates.delete(id); rebalance() }
  }, [id, priority])

  return { mounted: allowed && priority > 0, near, desktop, retained }
}
