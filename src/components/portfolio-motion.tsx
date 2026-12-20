'use client'

import { useEffect } from 'react'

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
      media.add({ motion: '(prefers-reduced-motion: no-preference)', desktop: '(hover: hover) and (pointer: fine)' }, ({ conditions }) => {
        if (!conditions?.motion) return
        const hero = main.querySelector<HTMLElement>('[data-hero]')
        const portrait = hero?.querySelector<HTMLElement>('[data-hero-portrait]')

        for (const item of main.querySelectorAll<HTMLElement>('[data-reveal]')) {
          if (item.getBoundingClientRect().top < innerHeight) continue
          const heading = /^H[12]$/.test(item.tagName)
          // No pre-hidden content; anchors, keyboard focus and snapshots can reveal it normally.
          gsap.from(item, { y: heading ? 14 : 10, duration: heading ? .64 : .5, ease: 'power3.out', immediateRender: false, clearProps: 'transform', scrollTrigger: { trigger: item, start: 'top 95%', once: true } })
        }

        const counters = Array.from(main.querySelectorAll<HTMLElement>('[data-count]'), counter => ({ counter, original: counter.textContent }))
        for (const { counter } of counters) {
          if (counter.getBoundingClientRect().top < innerHeight) continue
          const target = Number(counter.dataset.count)
          const decimals = Number(counter.dataset.decimals ?? 0)
          const reading = { value: target * .9 }
          gsap.to(reading, { value: target, duration: .58, ease: 'power2.out', scrollTrigger: { trigger: counter, start: 'top 95%', once: true }, onUpdate: () => {
            counter.textContent = reading.value.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
          } })
        }

        let first = Boolean(hero && path === '/' && !location.hash && scrollY < 60)
        if (first) {
          try {
            first = !sessionStorage.getItem('portfolio-seen')
            sessionStorage.setItem('portfolio-seen', '1')
          } catch { /* the site works without storage */ }
        }
        if (first && hero) {
          const timeline = gsap.timeline({ defaults: { ease: 'power3.out', clearProps: 'transform,opacity' } })
          const add = (selector: string, from: gsap.TweenVars, at: number) => {
            const elements = hero.querySelectorAll(selector)
            if (elements.length) timeline.from(elements, from, at)
          }
          add('[data-hero-grid], [data-hero-ghost]', { opacity: .6, duration: .62 }, 0)
          add('[data-hero-image]', { opacity: .82, scale: .99, duration: .68 }, .02)
          add('[data-hero-intro] > *, [data-hero-name] > *', { y: 10, duration: .52, stagger: .035 }, .06)
          add('[data-hero-profile]', { y: 8, duration: .5 }, .19)
          add('[data-hero-project] > :first-child', { y: 5, opacity: .8, duration: .48 }, .24)
        }

        // Leave links, touch, and browser/Next.js history restoration on the native path.
        const lenis = conditions.desktop ? new Lenis({ autoRaf: false, anchors: false, syncTouch: false }) : null
        const raf = (time: number) => lenis?.raf(time * 1000)
        const unsubscribe = lenis?.on('scroll', ScrollTrigger.update)
        if (lenis) gsap.ticker.add(raf)

        let stopParallax: (() => void) | undefined
        if (conditions.desktop && hero && portrait) {
          const x = gsap.quickTo(portrait, 'x', { duration: .32, ease: 'power3.out' })
          const move = (event: PointerEvent) => { if (event.pointerType === 'mouse') x(((event.clientX / innerWidth) - .5) * 10) }
          const reset = () => x(0)
          hero.addEventListener('pointermove', move)
          hero.addEventListener('pointerleave', reset)
          stopParallax = () => { hero.removeEventListener('pointermove', move); hero.removeEventListener('pointerleave', reset) }
        }
        return () => {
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
