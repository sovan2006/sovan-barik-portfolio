'use client'

import Link from 'next/link'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { gsap } from 'gsap'
import { ArrowUpRight, Asterisk, Mail, Menu, Plus, X } from 'lucide-react'
import { navigation } from '@/portfolio-data'
import type { PortfolioContent } from '@/lib/editorial-schema'

const menuOrder = ['Home', 'About', 'Contact', 'Services', 'Blogs', 'Projects']
const menuLinks = menuOrder.map(label => navigation.find(([name]) => name === label)!)

export function PortfolioHeader({ path, profile }: { path: string; profile: PortfolioContent['settings'] }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const animation = useRef<gsap.core.Timeline | null>(null)
  const active = (href: string) => path === href || (href !== '/' && path.startsWith(`${href}/`))

  useEffect(() => () => { animation.current?.kill() }, [])

  function openMenu() {
    const panel = dialog.current
    if (!panel || panel.open) return
    trigger.current?.focus({ preventScroll: true })
    panel.showModal()
    setMenuOpen(true)
    closeButton.current?.focus()
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.set(panel, { clearProps: 'clipPath' })
    animation.current = gsap.timeline({ defaults: { ease: 'power4.out' } })
      .fromTo(panel, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: .62 })
      .fromTo(panel.querySelector('[data-menu-ghost]'), { x: -45, opacity: 0 }, { x: 0, opacity: 1, duration: .8 }, .06)
      .fromTo(panel.querySelectorAll('[data-menu-link]'), { x: -16, y: 27, opacity: .35 }, { x: 0, y: 0, opacity: 1, duration: .5, stagger: .05 }, .13)
      .fromTo(panel.querySelector('[data-menu-meta]'), { y: 14, opacity: .35 }, { y: 0, opacity: 1, duration: .52 }, .32)
      .fromTo(closeButton.current, { rotate: -30, opacity: .55 }, { rotate: 0, opacity: 1, duration: .32 }, .22)
  }

  function closeMenu(immediate = false) {
    const panel = dialog.current
    if (!panel?.open) return
    const finish = () => {
      panel.close()
      trigger.current?.focus({ preventScroll: true })
    }
    const timeline = animation.current
    if (timeline && timeline.time() > .05 && !immediate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      timeline.eventCallback('onReverseComplete', finish).timeScale(1.9).reverse()
    } else finish()
  }

  function resetMenu() {
    animation.current?.progress(1, true).kill()
    animation.current = null
    setMenuOpen(false)
    trigger.current?.focus({ preventScroll: true })
  }

  function onNavigation(event: MouseEvent<HTMLAnchorElement>) {
    if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) closeMenu(true)
  }

  return <header data-hero-header={path === '/' ? '' : undefined} className={`${path === '/' ? 'absolute inset-x-0 top-0 bg-[#53180c]/16' : 'relative bg-[#b33412]'} z-20 border-b border-white/25 text-white`}>
    <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-5 focus:top-2 focus:z-30 focus:bg-paper focus:p-3 focus:text-ink">Skip to content</a>
    <div className="mx-auto flex h-17 max-w-[1500px] items-center justify-between gap-6 px-5 sm:px-10 lg:px-[min(10.5%,157.5px)]">
      <Link href="/" data-hero-nav className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap text-lg font-extrabold tracking-[-.065em]">{profile.name}<Asterisk aria-hidden size={15} /></Link>
      <nav aria-label="Main navigation" className="hidden flex-1 justify-evenly gap-2 md:flex">{navigation.filter(([name]) => ['Home', 'About', 'Services', 'Contact'].includes(name)).map(([name, href]) => <Link key={href} href={href} data-hero-nav aria-current={active(href) ? 'page' : undefined} className={`inline-flex min-h-11 items-center px-2 text-sm font-semibold underline-offset-6 hover:underline ${active(href) ? 'underline' : ''}`}>{name}</Link>)}</nav>
      <button ref={trigger} type="button" aria-label="Open menu" aria-expanded={menuOpen} aria-haspopup="dialog" aria-controls="portfolio-menu" onClick={openMenu} className="grid size-11 cursor-pointer place-items-center hover:bg-white/12"><Menu aria-hidden size={27} strokeWidth={1.5} /></button>
    </div>
    <dialog id="portfolio-menu" ref={dialog} onClose={resetMenu} onCancel={event => { event.preventDefault(); closeMenu() }} onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); closeMenu() } }} aria-label="Portfolio menu" className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto border-0 bg-[#110e0df5] text-white backdrop:bg-[#150d0a20]" data-lenis-prevent>
      <div data-menu-ghost aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-8 overflow-hidden text-center text-[clamp(6rem,19vw,22rem)] leading-none font-black tracking-[-.09em] whitespace-nowrap text-white/5 uppercase">{profile.name}</div>
      <div className="relative mx-auto max-w-[1500px] px-5 pb-10 sm:px-10 lg:px-[min(10.5%,157.5px)]">
        <div className="flex h-17 items-center justify-between border-b border-white/25">
          <span className="text-lg font-extrabold tracking-[-.065em]">{profile.name} <span className="text-orange">✳</span></span>
          <button ref={closeButton} type="button" aria-label="Close menu" onClick={() => closeMenu()} className="grid size-11 cursor-pointer place-items-center text-white hover:text-orange"><X aria-hidden size={27} /></button>
        </div>
        <div className="grid gap-7 py-7 md:grid-cols-[1.35fr_.65fr] md:gap-15 md:py-12">
          <nav aria-label="Portfolio pages" className="min-w-0">{menuLinks.map(([name, href]) => <Link key={href} href={href} onClick={onNavigation} data-menu-link aria-current={active(href) ? 'page' : undefined} className={`group flex min-h-13 items-center justify-between gap-2 border-b border-white/20 py-1.5 text-[clamp(2.5rem,8vw,6.25rem)] leading-[.96] font-black tracking-[-.075em] uppercase transition-colors hover:text-orange focus-visible:text-orange ${active(href) ? 'text-orange' : ''}`}>{name}<Plus aria-hidden className="mr-2 size-5 shrink-0 transition-transform group-hover:rotate-90" /></Link>)}</nav>
          <div data-menu-meta className="self-center border-t border-white/20 pt-6 text-sm md:border-t-0 md:border-l md:pt-0 md:pl-8">
            <p className="font-mono uppercase tracking-widest text-orange">Contact / Social</p>
            <p className="mt-5 text-lg font-bold">{profile.location}</p>
            <a href={`mailto:${profile.email}`} className="mt-1 inline-flex min-h-11 items-center gap-2 break-all font-semibold hover:text-orange"><Mail aria-hidden size={16} />{profile.email}</a>
            <div className="mt-3 flex flex-wrap gap-4">{profile.socials.map(([name, href]) => <a key={name} href={href} className="inline-flex min-h-11 items-center gap-1.5 hover:text-orange">{name}<ArrowUpRight aria-hidden size={15} /></a>)}</div>
            <a download href={profile.resume} className="inline-flex min-h-11 items-center gap-1.5 hover:text-orange">Download résumé<ArrowUpRight aria-hidden size={15} /></a>
          </div>
        </div>
      </div>
    </dialog>
  </header>
}
