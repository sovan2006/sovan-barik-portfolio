'use client'

import { useEffect, useRef, useState } from 'react'
import type { Project, ProjectPreview } from '@/portfolio-data'
import { FloatingBrowserFrame } from './FloatingBrowserFrame'
import { PreviewFallback } from './PreviewFallback'
import { PreviewLoadingSkeleton } from './PreviewLoadingSkeleton'
import { ProjectPreviewModal } from './ProjectPreviewModal'
import { useLazyPreview } from './useLazyPreview'
import { useResponsiveIframe } from './useResponsiveIframe'

type PreviewProject = Project & { demo: string; preview: ProjectPreview }

function FrameContent({ project, interactive, frameStyle, onStatus }: {
  project: PreviewProject
  interactive: boolean
  frameStyle: ReturnType<typeof useResponsiveIframe>['frameStyle']
  onStatus: (status: 'loading' | 'loaded' | 'failed') => void
}) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'failed'>('loading')
  const frame = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    const element = frame.current
    if (!element) return
    const fail = () => setStatus('failed')
    element.addEventListener('error', fail)
    return () => element.removeEventListener('error', fail)
  }, [])

  useEffect(() => {
    onStatus(status)
    if (status !== 'loading') return
    const timer = window.setTimeout(() => setStatus('failed'), 12_000)
    const checkPolicy = (event: SecurityPolicyViolationEvent) => {
      if (event.disposition !== 'enforce' || !['frame-src', 'child-src'].includes(event.effectiveDirective)) return
      try {
        if (new URL(event.blockedURI).origin === new URL(project.demo).origin) setStatus('failed')
      } catch { /* opaque CSP diagnostics cannot be attributed to this preview */ }
    }
    document.addEventListener('securitypolicyviolation', checkPolicy)
    return () => { window.clearTimeout(timer); document.removeEventListener('securitypolicyviolation', checkPolicy) }
  }, [status, project.demo, onStatus])

  if (status === 'failed') return null

  return <>
    <div className={`absolute inset-0 ${interactive && status === 'loaded' ? '' : 'pointer-events-none'}`}
      inert={!interactive || status !== 'loaded'} aria-hidden={!interactive || status !== 'loaded' ? true : undefined}>
      <iframe ref={frame} src={project.demo} title={`${project.shortName} live website`} style={frameStyle}
        className={`absolute top-0 left-0 block max-w-none border-0 bg-white ${status === 'loading' ? 'opacity-0' : ''}`}
        tabIndex={interactive && status === 'loaded' ? 0 : -1}
        sandbox="allow-scripts allow-same-origin allow-forms allow-downloads"
        allow="camera 'none'; microphone 'none'; geolocation 'none'; payment 'none'"
        referrerPolicy="no-referrer" onLoad={() => setStatus(previous => previous === 'loading' ? 'loaded' : previous)} />
    </div>
    {status === 'loading' && <PreviewLoadingSkeleton name={project.shortName} />}
  </>
}

function PreviewWindow({ project, expanded, expand, close }: {
  project: PreviewProject
  expanded: boolean
  expand: () => void
  close: () => void
}) {
  const anchor = useRef<HTMLDivElement>(null)
  const interactionControl = useRef<HTMLButtonElement>(null)
  const [interactive, setInteractive] = useState(false)
  const [version, setVersion] = useState(0)
  const [status, setStatus] = useState<'loading' | 'loaded' | 'failed'>('loading')
  const permitted = project.preview.embedding === 'allowed'
  const lease = useLazyPreview({ anchor, enabled: permitted && status !== 'failed', interactive, expanded })
  const { stage, stageStyle, frameStyle } = useResponsiveIframe(project.preview.viewport, expanded)
  const active = (interactive && lease.mounted) || expanded
  const failure = !permitted ? 'This website doesn’t allow embedding.'
    : status === 'failed' ? 'Live preview unavailable. Showing a website capture.' : undefined
  const canInteract = interactive && status !== 'failed'
  const focusFrame = useRef(false)

  useEffect(() => {
    if (!focusFrame.current || expanded || !interactive || !lease.mounted || status !== 'loaded') return
    focusFrame.current = false
    if (document.activeElement === interactionControl.current) stage.current?.querySelector('iframe')?.focus({ preventScroll: true })
  }, [expanded, interactive, lease.mounted, stage, status])

  useEffect(() => {
    if (expanded || !interactive || lease.near) return
    const timeout = window.setTimeout(() => setInteractive(false), 12_000)
    return () => window.clearTimeout(timeout)
  }, [expanded, interactive, lease.near])

  function refresh() {
    setStatus('loading')
    setVersion(value => value + 1)
    if (!expanded && !lease.desktop) setInteractive(true)
  }

  function toggleInteraction() {
    if (canInteract) {
      focusFrame.current = false
      setInteractive(false)
      return
    }
    if (status === 'failed') refresh()
    focusFrame.current = true
    interactionControl.current?.focus({ preventScroll: true })
    setInteractive(true)
  }

  return <div ref={anchor} className={expanded ? 'h-full min-h-0' : undefined}
    onKeyDown={event => {
      if (!expanded && event.key === 'Escape' && interactive) {
        event.stopPropagation()
        focusFrame.current = false
        setInteractive(false)
        interactionControl.current?.focus({ preventScroll: true })
      }
    }}>
    <FloatingBrowserFrame name={project.shortName} url={project.demo} delay={project.preview.delay}
      expanded={expanded} stable={active} inView={lease.near} canEmbed={permitted} refresh={refresh}
      interaction={permitted && !expanded ? { toggle: toggleInteraction, pressed: canInteract, ref: interactionControl } : undefined}
      expand={() => { if (status === 'failed') refresh(); expand() }} close={close}>
      <div ref={stage} style={stageStyle}
        className={`relative isolate overflow-hidden bg-[#f3e8dc] ${expanded ? 'min-h-0 flex-1' : 'rounded-b-2xl'}`}
        data-lenis-prevent={active ? '' : undefined}>
        {(!lease.mounted || status === 'loading') && <PreviewFallback name={project.shortName} url={project.demo} photo={project.photo} reason={failure} />}
        {lease.mounted && <FrameContent key={version} project={project} interactive={active} frameStyle={frameStyle} onStatus={setStatus} />}
      </div>
    </FloatingBrowserFrame>
  </div>
}

export function LiveProjectPreview({ project }: { project: PreviewProject }) {
  return <ProjectPreviewModal name={project.shortName}>
    {controls => <PreviewWindow project={project} {...controls} />}
  </ProjectPreviewModal>
}
