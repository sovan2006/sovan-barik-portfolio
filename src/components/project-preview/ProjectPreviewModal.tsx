import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'

export function ProjectPreviewModal({
  name, children,
}: {
  name: string
  children: (controls: { expanded: boolean; expand: () => void; close: () => void }) => ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const origin = useRef<{ x: number; y: number } | null>(null)
  const timer = useRef<number | undefined>(undefined)
  const [phase, setPhase] = useState<'inline' | 'expanded' | 'closing'>('inline')
  const [height, setHeight] = useState<number>()
  const expanded = phase !== 'inline'

  useEffect(() => () => window.clearTimeout(timer.current), [])

  useLayoutEffect(() => {
    const element = dialog.current
    if (phase === 'expanded') {
      element?.querySelector<HTMLElement>('[data-preview-close]')?.focus({ preventScroll: true })
    } else if (phase === 'inline' && origin.current) {
      const previous = origin.current
      origin.current = null
      window.scrollTo({ left: previous.x, top: previous.y, behavior: 'instant' })
      // The fullscreen button is rendered again after the close button is removed.
      element?.querySelector<HTMLElement>('[data-preview-expand]')?.focus({ preventScroll: true })
    }
  }, [phase])

  function expand() {
    const element = dialog.current
    if (!element || expanded) return
    origin.current = { x: scrollX, y: scrollY }
    setHeight(element.offsetHeight)
    // Promote the existing dialog without moving its iframe in the DOM.
    element.removeAttribute('open')
    try { element.showModal() } catch {
      element.setAttribute('open', '')
      origin.current = null
      return
    }
    setPhase('expanded')
  }

  function close() {
    const element = dialog.current
    if (!element || phase !== 'expanded') return
    const finish = () => {
      element.close()
      element.setAttribute('open', '')
      setPhase('inline')
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return finish()
    setPhase('closing')
    timer.current = window.setTimeout(finish, 180)
  }

  return <div style={expanded ? { height } : undefined}>
    <dialog ref={dialog} open data-project-modal={expanded ? phase : undefined}
      role={expanded ? undefined : 'presentation'} aria-label={expanded ? `${name} fullscreen preview` : undefined}
      onCancel={event => { event.preventDefault(); close() }}
      onClick={event => { if (expanded && event.target === event.currentTarget) close() }}
      data-lenis-prevent={expanded ? '' : undefined}
      className={expanded
        ? `fixed inset-0 m-auto h-[95dvh] max-h-none w-[95vw] max-w-none overflow-visible rounded-2xl border-0 bg-transparent p-0 backdrop:bg-[#1a100ccd] ${phase === 'closing' ? 'motion-safe:animate-project-modal-out' : 'motion-safe:animate-project-modal-in'}`
        : 'relative m-0 block w-full max-w-none overflow-visible border-0 bg-transparent p-0'}>
      {children({ expanded, expand, close })}
    </dialog>
  </div>
}
