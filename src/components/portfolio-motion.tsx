'use client'

import { useEffect } from 'react'

const revealTargets = '[data-reveal], [data-motion-media], [data-project-window], [data-motion-accent]'
const motionTiming = { ease: 'cubic-bezier(.22, 1, .36, 1)', stagger: 76, text: 720, media: 880, window: 820, content: 560 }

function observeReveals(main: HTMLElement) {
  const active = new Map<HTMLElement, Animation>()
  const observed = new WeakSet<HTMLElement>()
  const observer = new IntersectionObserver(entries => {
    let order = 0
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || !(target instanceof HTMLElement)) continue
      observer.unobserve(target)
      if (target.contains(document.activeElement)) continue
      const media = target.hasAttribute('data-motion-media')
      const project = target.hasAttribute('data-project-window')
      const accent = target.hasAttribute('data-motion-accent')
      const heading = /^H[1-3]$/.test(target.tagName)
      const frames = project
        ? [{ translate: '0 22px', scale: '.97', opacity: .65 }, { translate: '0 0', scale: '1', opacity: 1 }]
        : media || heading || accent
        ? [{ clipPath: 'inset(0 0 34% 0)', translate: '0 16px', opacity: .66 }, { clipPath: 'inset(-10% -4% -12% -4%)', translate: '0 0', opacity: 1 }]
        : [{ translate: '0 18px', opacity: .64 }, { translate: '0 0', opacity: 1 }]
      const animation = target.animate(frames, {
        duration: project ? motionTiming.window : media ? motionTiming.media : heading || accent ? motionTiming.text : motionTiming.content,
        delay: Math.min(order++, 3) * motionTiming.stagger,
        easing: motionTiming.ease,
        fill: 'backwards',
      })
      active.set(target, animation)
      animation.onfinish = animation.oncancel = () => active.delete(target)
    }
  }, { rootMargin: '0px 0px -3% 0px' })

  function register(root: HTMLElement, initial = false) {
    const targets = Array.from(root.querySelectorAll<HTMLElement>(revealTargets))
    if (root.matches(revealTargets)) targets.unshift(root)
    for (const element of targets) {
      if (observed.has(element) || element.closest('[data-hero]')) continue
      observed.add(element)
      // Don't pre-hide above-the-fold content or interrupt deep-link restoration.
      if (!initial || element.getBoundingClientRect().top > innerHeight) observer.observe(element)
    }
  }

  register(main, true)
  const footer = document.querySelector<HTMLElement>('footer')
  if (footer) register(footer, true)
  const changes = new MutationObserver(records => {
    for (const record of records) {
      for (const node of record.addedNodes) if (node instanceof HTMLElement) register(node)
      for (const node of record.removedNodes) if (node instanceof HTMLElement && !node.isConnected) {
        if (node.matches(revealTargets)) observer.unobserve(node)
        for (const element of node.querySelectorAll(revealTargets)) observer.unobserve(element)
      }
    }
    for (const [element, animation] of active) if (!element.isConnected) animation.cancel()
  })
  changes.observe(main, { childList: true, subtree: true })
  const showFocused = (event: FocusEvent) => {
    if (!(event.target instanceof HTMLElement)) return
    for (const [element, animation] of active) {
      if (element.contains(event.target)) animation.cancel()
    }
  }
  document.addEventListener('focusin', showFocused)

  return () => {
    document.removeEventListener('focusin', showFocused)
    changes.disconnect()
    observer.disconnect()
    for (const animation of active.values()) animation.cancel()
    active.clear()
  }
}

export function PortfolioMotion({ path }: { path: string }) {
  useEffect(() => {
    let disposed = false
    let revert: (() => void) | undefined
    void Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('lenis')]).then(([{ gsap }, { ScrollTrigger }, { default: Lenis }]) => {
      const main = document.getElementById('main')
      if (disposed || !main) return
      gsap.registerPlugin(ScrollTrigger)
      const media = gsap.matchMedia(main)
      revert = () => media.revert()
      media.add({ motion: '(prefers-reduced-motion: no-preference)', desktop: '(min-width: 1024px) and (hover: hover) and (pointer: fine)' }, ({ conditions }) => {
        if (!conditions?.motion) return
        const hero = main.querySelector<HTMLElement>('[data-hero]')
        const portrait = hero?.querySelector<HTMLElement>('[data-hero-portrait]')

        const stopReveals = observeReveals(main)

        const counters = Array.from(main.querySelectorAll<HTMLElement>('[data-count]'), counter => ({ counter, original: counter.textContent }))
        for (const { counter } of counters) {
          if (counter.getBoundingClientRect().top < innerHeight) continue
          const target = Number(counter.dataset.count)
          const decimals = Number(counter.dataset.decimals ?? 0)
          const reading = { value: target * .45 }
          gsap.to(reading, { value: target, duration: .92, ease: 'power3.out', scrollTrigger: { trigger: counter, start: 'top 90%', once: true }, onUpdate: () => {
            counter.textContent = reading.value.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
          } })
        }

        // Leave links, touch, and browser/Next.js history restoration on the native path.
        const lenis = conditions.desktop ? new Lenis({ autoRaf: false, anchors: false, syncTouch: false, lerp: .11 }) : null
        const raf = (time: number) => lenis?.raf(time * 1000)
        const unsubscribe = lenis?.on('scroll', ScrollTrigger.update)
        if (lenis) gsap.ticker.add(raf)

        let stopParallax: (() => void) | undefined
        if (conditions.desktop && hero && portrait) {
          gsap.to(portrait, { y: 52, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .65 } })
          const ghost = hero.querySelector('[data-hero-ghost]')
          if (ghost) gsap.to(ghost, { y: -24, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: .8 } })
          const x = gsap.quickTo(portrait, 'x', { duration: .55, ease: 'power3.out' })
          const move = (event: PointerEvent) => {
            if (event.pointerType !== 'mouse') return
            const { left, width } = hero.getBoundingClientRect()
            if (width) x(((event.clientX - left) / width - .5) * 24)
          }
          const reset = () => x(0)
          hero.addEventListener('pointermove', move)
          hero.addEventListener('pointerleave', reset)
          stopParallax = () => { hero.removeEventListener('pointermove', move); hero.removeEventListener('pointerleave', reset) }
        }
        if (conditions.desktop) for (const layer of main.querySelectorAll('[data-photo-parallax]')) {
          if (!layer.parentElement) continue
          gsap.fromTo(layer, { scale: 1.09, yPercent: -3 }, {
            scale: 1.09, yPercent: 3, ease: 'none',
            scrollTrigger: { trigger: layer.parentElement, start: 'top bottom', end: 'bottom top', scrub: .9 },
          })
        }
        if (conditions.desktop) for (const accent of main.querySelectorAll('[data-motion-accent]')) {
          gsap.to(accent, { color: '#b33213', ease: 'none', scrollTrigger: { trigger: accent, start: 'top 82%', end: 'top 46%', scrub: .45 } })
        }
        return () => {
          stopReveals()
          stopParallax?.()
          for (const { counter, original } of counters) counter.textContent = original
          if (lenis) gsap.ticker.remove(raf)
          unsubscribe?.()
          lenis?.destroy()
        }
      })
    }).catch(() => { revert?.() })
    return () => { disposed = true; revert?.() }
  }, [path])

  return null
}
