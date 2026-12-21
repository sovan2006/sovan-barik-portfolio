import { ExternalLink, Maximize, MousePointer2, RotateCw, X } from 'lucide-react'
import { useEffect, useRef, type CSSProperties, type PointerEvent, type ReactNode, type Ref } from 'react'

const chromeControl = 'grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-[#624733] hover:bg-[#ede0d2] hover:text-[#812610] focus-visible:outline-rust disabled:cursor-default disabled:text-[#806d5e]'

export function FloatingBrowserFrame({
  name, url, delay, expanded, stable, inView, canEmbed, refresh, expand, close, interaction, children,
}: {
  name: string
  url: string
  delay: number
  expanded: boolean
  stable: boolean
  inView: boolean
  canEmbed: boolean
  refresh: () => void
  expand: () => void
  close: () => void
  interaction?: { toggle: () => void; pressed: boolean; ref: Ref<HTMLButtonElement> }
  children: ReactNode
}) {
  const surface = useRef<HTMLDivElement>(null)
  const update = useRef(0)
  const domain = new URL(url).hostname

  function reset() {
    cancelAnimationFrame(update.current)
    surface.current?.style.removeProperty('--preview-rotate-x')
    surface.current?.style.removeProperty('--preview-rotate-y')
  }

  useEffect(() => {
    if (stable) reset()
    return () => cancelAnimationFrame(update.current)
  }, [stable])

  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (stable || event.pointerType !== 'mouse' || !matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - left) / width - .5
    const y = (event.clientY - top) / height - .5
    cancelAnimationFrame(update.current)
    update.current = requestAnimationFrame(() => {
      surface.current?.style.setProperty('--preview-rotate-x', `${-y * 5}deg`)
      surface.current?.style.setProperty('--preview-rotate-y', `${x * 6}deg`)
    })
  }

  return <div onPointerMove={tilt} onPointerLeave={reset} className={`relative [perspective:1100px] ${expanded ? 'h-full min-h-0' : ''}`}>
    <div ref={surface} style={{ '--preview-delay': `${delay}s` } as CSSProperties}
      className={`flex min-h-0 min-w-0 flex-col rounded-2xl border border-[#d9cbbb] bg-[#fffaf3] text-ink shadow-[0_10px_28px_-15px_#572c17a6,0_2px_6px_#48200e14] motion-safe:transition-[transform,box-shadow] motion-safe:duration-300 motion-safe:ease-editorial ${expanded ? 'h-full overflow-hidden' : ''} ${stable ? '' : 'motion-safe:[transform:rotateX(var(--preview-rotate-x,0deg))_rotateY(var(--preview-rotate-y,0deg))] motion-safe:hover:shadow-[0_20px_34px_-16px_#572c17a6,0_3px_8px_#48200e18]'} ${!stable && inView ? 'md:motion-safe:animate-project-float focus-within:[animation-play-state:paused] hover:[animation-play-state:paused]' : ''}`}>
      <div className="flex shrink-0 items-center justify-between gap-x-1 rounded-t-2xl border-b border-[#ebdbcd] bg-[#fcf3e9] px-1.5 sm:px-2.5">
        <span title={domain} className="min-w-0 truncate pl-1 text-sm font-semibold text-[#624733]">{domain}</span>
        <div className="flex shrink-0 items-center">
          {interaction && <button ref={interaction.ref} type="button" aria-label={`Interact with ${name}`} title={interaction.pressed ? 'Exit interaction' : 'Interact with website'} aria-pressed={interaction.pressed} onClick={interaction.toggle} className={`${chromeControl} aria-pressed:bg-rust aria-pressed:text-white`}><MousePointer2 aria-hidden="true" className="size-4" /></button>}
          {canEmbed && <button type="button" className={chromeControl} aria-label={`Refresh ${name} preview`} title="Refresh preview" onClick={refresh}><RotateCw aria-hidden="true" className="size-4" /></button>}
          <a href={url} target="_blank" rel="noopener noreferrer" className={chromeControl} aria-label={`Open ${name} in a new tab`} title="Open in new tab"><ExternalLink aria-hidden="true" className="size-4" /></a>
          {expanded
            ? <button type="button" data-preview-close className={chromeControl} aria-label={`Close ${name} fullscreen preview`} title="Close fullscreen" onClick={close}><X aria-hidden="true" className="size-5" /></button>
            : canEmbed && <button type="button" data-preview-expand className={chromeControl} aria-label={`Expand ${name} preview`} title="Expand preview" aria-haspopup="dialog" onClick={expand}><Maximize aria-hidden="true" className="size-4" /></button>}
        </div>
      </div>
      {children}
    </div>
  </div>
}
