'use client'

import Link from 'next/link'
import Image from 'next/image'
import { createContext, useContext, useId, useState, type ReactNode } from 'react'
import { MessageForm, NewsletterForm } from './portfolio-forms'
import { PortfolioHeader } from './portfolio-header'
import { PortfolioMotion } from './portfolio-motion'
import { LiveProjectPreview } from './project-preview/LiveProjectPreview'
import { achievements, articleCovers, articles, navigation, photoCredits, portfolioAttachmentPath, process, projectFilters, projects, services, workspacePhotos, type Project } from '@/portfolio-data'
import type { Catalog } from '@/lib/portfolio-editorial'

const wrap = 'mx-auto w-full max-w-[1500px] px-5 sm:px-10 lg:px-[min(10.5%,157.5px)]'
const pad = 'py-17 md:py-27 xl:py-32'
const mono = 'font-mono text-sm font-medium uppercase tracking-[.09em]'
const title = 'text-[clamp(2.45rem,6.65vw,6.7rem)] font-extrabold uppercase leading-[.9] tracking-[-.083em]'
const action = 'inline-flex min-h-12 w-fit items-center justify-center gap-3 py-1 pr-1.5 pl-3 text-sm font-bold uppercase transition-colors'
const projectPath = (slug: string) => `/projects/${slug}`
const CatalogContext = createContext<Catalog | null>(null)
function useCatalog() {
  const catalog = useContext(CatalogContext)
  if (!catalog) throw new Error('Portfolio must provide a published catalog.')
  return catalog
}

function Icon({ type = 'arrow', className = '' }: { type?: 'arrow' | 'down' | 'mark' | 'download' | 'back' | 'menu' | 'close'; className?: string }) {
  const paths = {
    arrow: 'M5 15 15 5M5 5h10v10', down: 'M10 3v14m-5-5 5 5 5-5',
    mark: 'M10 2v16M3 6l14 8M3 14l14-8',
    download: 'M10 2v11m-4-4 4 4 4-4M3 14v4h14v-4',
    back: 'M17 10H3m5-5-5 5 5 5', menu: 'M3 7h14M3 13h14', close: 'M5 5l10 10M15 5 5 15',
  }
  return <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={`size-5 shrink-0 ${className}`}><path d={paths[type]} /></svg>
}

function Kicker({ children, light = false, onPhoto = false }: { children: ReactNode; light?: boolean; onPhoto?: boolean }) {
  return <p className={`${mono} flex items-center gap-2 ${onPhoto ? 'text-[#ffa382]' : light ? 'text-orange' : 'text-rust'}`}><Icon type="mark" className="size-4" />{children}</p>
}

function Button({ href, children, variant = 'dark', icon = 'arrow', download = false, label }: { href: string; children: ReactNode; variant?: 'dark' | 'outline' | 'light'; icon?: 'arrow' | 'down' | 'download' | 'back'; download?: boolean; label?: string }) {
  const styles = { dark: 'bg-ink text-white hover:bg-[#39342d]', outline: 'border border-line bg-[#ebebeb] text-ink hover:border-rust hover:bg-rust hover:text-white', light: 'bg-paper text-ink hover:bg-white' }
  const contents = <>{children}<span className="relative grid size-8 shrink-0 place-items-center overflow-hidden bg-rust text-white"><Icon type={icon} className="size-4 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-editorial motion-safe:group-hover:translate-x-7 motion-safe:group-focus-visible:translate-x-7" /><Icon type={icon} className="absolute size-4 -translate-x-7 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-editorial motion-safe:group-hover:translate-x-0 motion-safe:group-focus-visible:translate-x-0" /></span></>
  const className = `${action} group ${styles[variant]}`
  return href.startsWith('/') && !download ? <Link href={href} className={className} aria-label={label}>{contents}</Link> : <a href={href} download={download || undefined} className={className} aria-label={label}>{contents}</a>
}

function EditorialPhoto({ photo, sizes, eager = false, zoom = false, decorative = false, product = false, parallax = false }: { photo: Project['photo']; sizes: string; eager?: boolean; zoom?: boolean; decorative?: boolean; product?: boolean; parallax?: boolean }) {
  const [failedSrc, setFailedSrc] = useState<string>()
  return <span data-motion-media={!eager && !decorative ? '' : undefined} className={`relative block size-full overflow-hidden ${product ? 'bg-[#25211e]' : 'bg-[#322824]'}`}>
    {failedSrc === photo.src
      ? <span className="absolute inset-0 grid place-items-center p-2 text-center text-sm text-white" aria-hidden={decorative}>Image unavailable</span>
      : <picture className="absolute inset-0" data-photo-parallax={parallax ? '' : undefined}>
        <source type="image/webp" srcSet={photo.srcSet} sizes={sizes} />
        <Image src={photo.src} alt={decorative ? '' : photo.alt} fill unoptimized loading={eager ? 'eager' : 'lazy'} onError={() => setFailedSrc(photo.src)} className={`${product ? 'object-contain' : 'object-cover'} ${zoom ? 'motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-editorial motion-safe:group-hover:scale-[1.06] motion-safe:group-focus-within:scale-[1.06]' : ''}`} />
      </picture>}
    {!product && <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />}
  </span>
}

function PhotoCredit({ credit }: { credit: keyof typeof photoCredits }) {
  const { author, source, license, licenseUrl, edits } = photoCredits[credit]
  return <span className="block text-sm leading-relaxed">
    <a href={source} className="inline-flex min-h-11 items-center underline underline-offset-3" rel="external">{author}</a>{' · '}
    <a href={licenseUrl} className="inline-flex min-h-11 items-center underline underline-offset-3" rel="license">{license}</a>{' · '}{edits}
  </span>
}

function Hero() {
  const [imageFailed, setImageFailed] = useState(false)
  const grain = useId()
  const { projects, content: { settings: profile } } = useCatalog()
  return <>
    <section data-hero className="relative isolate overflow-hidden bg-[#ab321c] text-white">
      <div aria-hidden="true" className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_at_53%_32%,#c04c2b,transparent_63%),linear-gradient(125deg,#742419,#a8301d_76%)]" />
      <svg aria-hidden="true" focusable="false" className="pointer-events-none absolute inset-0 -z-10 size-full opacity-[.12] mix-blend-soft-light"><filter id={grain}><feTurbulence type="fractalNoise" baseFrequency=".81" numOctaves="2" stitchTiles="stitch" /></filter><rect width="100%" height="100%" filter={`url(#${grain})`} /></svg>
      <div className={`${wrap} relative flex min-h-[min(690px,113svh)] flex-col justify-between pt-26 pb-6 md:h-[100svh] md:min-h-[590px] md:max-h-[960px] md:pt-[clamp(11rem,29svh,18rem)] md:pb-[clamp(3.4rem,10svh,7rem)]`}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-5 inset-y-0 -z-10 sm:inset-x-10 lg:inset-x-[10.5%]">
          <div data-hero-grid className="absolute inset-0 border-x border-white/17"><div className="absolute inset-y-0 left-1/3 border-l border-white/15" /><div className="absolute inset-y-0 left-2/3 border-l border-white/15" />
            {[31, 68].map(top => <div key={top} style={{ top: `${top}%` }} className="absolute inset-x-0 border-t border-white/15 before:absolute before:top-[-5px] before:left-[-4px] before:text-[12px] before:leading-none before:text-white/70 before:content-['+'] after:absolute after:top-[-5px] after:right-[-4px] after:text-[12px] after:leading-none after:text-white/70 after:content-['+']" />)}
          </div>
          <div data-hero-ghost className="absolute inset-x-0 top-[4.65rem] whitespace-nowrap text-center text-[clamp(3.6rem,15.5vw,16.25rem)] leading-[.8] font-black tracking-[-.10em] text-[#fff1df]/15 uppercase">{profile.name}</div>
        </div>
        <div data-hero-portrait className="pointer-events-none absolute inset-x-0 bottom-[93px] h-[70%] md:bottom-0 md:h-[91%]">
          {imageFailed
            ? <span className="absolute inset-0 grid place-items-center text-[clamp(7rem,22vw,18rem)] leading-none font-black text-white/62" aria-label="Portrait unavailable">{profile.name.split(' ').map(name => name[0]).slice(0, 2).join('')}</span>
            : <picture className="absolute inset-0">
                <source type="image/webp" srcSet={`/portfolio/sovan-hero-portrait-480.webp 480w, ${profile.portrait} 850w`} sizes="(max-width: 767px) min(100vw, 63svh), min(74svh, 698px)" />
                <Image data-hero-image src={profile.portrait} alt={profile.portraitAlt} fill unoptimized onError={() => setImageFailed(true)} loading="eager" fetchPriority="high" className="absolute inset-0 size-full object-contain object-bottom [mask-image:linear-gradient(to_bottom,#000_58%,#000b_85%,transparent)] md:origin-bottom" />
              </picture>}
        </div>
        <div data-hero-intro className="relative z-10 mt-10 w-[min(56%,15rem)] border-l border-white/45 bg-[#6b2016]/80 py-2 pr-2 pl-2.5 sm:pl-3 md:mt-0 md:w-[24%] md:bg-transparent md:py-0 lg:w-[21%]">
          <p className="text-sm leading-[1.28] font-bold uppercase md:text-[clamp(.875rem,1.2vw,1.125rem)]">{profile.role}</p>
          <p className="mt-2 text-sm font-medium text-[#fff2eb]">{profile.location}</p>
        </div>
        {projects[0] && <Link data-hero-project href={projectPath(projects[0].slug)} className="group absolute top-[34%] right-5 z-10 w-[clamp(6.5rem,14vw,13rem)] rotate-[1.5deg] bg-[#fff8ef] p-[5px] text-ink shadow-[0_8px_23px_#4a190b55] transition-transform duration-300 hover:rotate-0 sm:right-10 sm:p-2 md:top-[29%] lg:right-[10.5%]">
          <div className="aspect-[.92] overflow-hidden"><EditorialPhoto photo={projects[0].photo} sizes="(max-width: 745px) 104px, (max-width: 1485px) 14vw, 208px" eager zoom decorative /></div>
          <span className="mt-1 flex min-h-8 items-center justify-between gap-1 bg-[#f0eae2] px-1.5 py-1 text-sm leading-tight font-bold"><span>{projects[0].shortName}<span className="hidden font-normal text-muted lg:block">Generative AI</span></span><Icon className="size-3.5 text-rust" /></span>
        </Link>}
        <div className="relative z-10 mt-45 flex min-w-0 flex-col justify-between gap-4 md:mt-0 md:flex-row md:items-end">
          <div data-hero-name className="min-w-0 md:@container md:flex-1">
            <p className={`${mono} mb-2 text-white md:mb-3`}>© {new Date().getFullYear()} / Portfolio</p>
            <h1 className="text-[clamp(2.6rem,12.1vw,10.5rem)] leading-[.82] font-black tracking-[-.08em] whitespace-nowrap text-white uppercase [text-shadow:0_2px_18px_#47150f99] [word-spacing:.13em] md:text-[min(8.8vw,9rem,16cqi)]">{profile.name}</h1>
          </div>
          <Link data-hero-profile href="/contact" className="group flex min-h-18 w-fit max-w-full shrink-0 items-center gap-2.5 border border-white/18 bg-ink p-2 pr-2.5 text-white transition-colors hover:bg-[#2d2623] sm:gap-3">
            <span aria-hidden="true" className="relative grid size-12 shrink-0 place-items-center overflow-hidden bg-[#bb441f] font-bold">{imageFailed ? 'SB' : <Image src="/portfolio/sovan-hero-avatar-96.webp" alt="" fill sizes="48px" className="scale-150 object-cover object-top" />}</span>
            <span className="max-w-32 text-sm leading-tight"><span className="block text-[#d0cbc8]">Let’s talk</span><span className="mt-1 block font-bold">{profile.name}</span><span className="hidden text-[#d0cbc8] lg:block">AI Engineer</span></span><span className="ml-1 grid size-8 place-items-center bg-paper text-ink"><Icon className="size-4" /></span>
          </Link>
        </div>
      </div>
    </section>
    <div className="border-b border-line">
      <div className={`${wrap} flex flex-wrap items-center justify-between gap-x-5 gap-y-3 py-5 md:min-h-21`}>
        <span className={`${mono} flex items-center gap-2 text-rust`}><Icon type="mark" className="size-4" /> Technology focus</span>
        {['Python', 'PyTorch', 'TensorFlow', 'FastAPI', 'LangChain', 'SQL'].map(tool => <span data-reveal key={tool} className="text-sm font-extrabold tracking-tight text-muted">{tool}</span>)}
      </div>
    </div>
  </>
}

function SectionHeading({ label, children }: { label: string; children: ReactNode }) {
  return <><Kicker>{label}</Kicker><h2 data-reveal className={`${title} mt-4`}>{children}</h2></>
}

function PageHeading({ label, name, description }: { label: string; name: string; description?: string }) {
  return <div className={`${wrap} pt-16 pb-12 sm:pt-24 md:pb-20 lg:pt-30`}>
    <Kicker>{label}</Kicker>
    <div className="mt-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-4"><h1 className={`min-w-0 max-w-5xl [overflow-wrap:anywhere] ${title} motion-safe:animate-headline-in`}>{name}{!/[.?!]$/.test(name) && <span className="text-rust">.</span>}</h1><span className={`${mono} inline-flex items-center gap-2 text-muted motion-safe:animate-panel-in motion-safe:[animation-delay:180ms]`}>© {new Date().getFullYear()}<Icon type="down" className="size-4" /></span></div>
    {description && <p className="mt-6 max-w-[620px] text-lg leading-relaxed text-muted motion-safe:animate-panel-in motion-safe:[animation-delay:220ms]">{description}</p>}
  </div>
}

function Tags({ items }: { items: readonly string[] }) {
  return <ul className="flex flex-wrap gap-1.5" aria-label="Technologies">{items.map(item => <li key={item} className="border border-line px-2.5 py-1 text-sm font-medium">{item}</li>)}</ul>
}

function Artwork({ kind, poster = false }: { kind: 'retrieval' | 'leaf' | 'signal' | 'fraud' | 'text'; poster?: boolean }) {
  const id = useId()
  const palette = { retrieval: ['#882a18', '#ffd3a7', '#f1834e'], leaf: ['#203127', '#e2ecbb', '#7a9464'], signal: ['#27233f', '#e0d6ff', '#796692'], fraud: ['#45231f', '#ffc1a3', '#b65d48'], text: ['#372a1d', '#f2d293', '#a07c52'] }[kind]
  if (poster) return <svg viewBox="0 0 240 265" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="block size-full">
    <defs>
      <linearGradient id={`${id}-wall`} x2="1" y2="1"><stop stopColor="#fda773" /><stop offset=".67" stopColor="#eb743e" /><stop offset="1" stopColor="#a73517" /></linearGradient>
      <linearGradient id={`${id}-glass`} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#fff6d7" /><stop offset=".5" stopColor="#fcd39e" /><stop offset="1" stopColor="#ec8551" /></linearGradient>
      <linearGradient id={`${id}-floor`} x2="0" y2="1"><stop stopColor="#e76331" /><stop offset="1" stopColor="#9c290d" /></linearGradient>
      <radialGradient id={`${id}-shadow`}><stop stopColor="#4b1009" stopOpacity=".66" /><stop offset="1" stopColor="#4b1009" stopOpacity="0" /></radialGradient>
    </defs>
    <path d="M0 0h240v265H0z" fill={`url(#${id}-wall)`} />
    <path d="M112 0h90l-86 193H31z" fill="#ffce91" opacity=".35" />
    <path d="M0 210h240v55H0z" fill={`url(#${id}-floor)`} />
    <path d="M0 208h240v5H0z" fill="#ffb181" opacity=".55" />
    <ellipse cx="132" cy="225" rx="105" ry="16" fill={`url(#${id}-shadow)`} />
    <g transform="translate(127 139) rotate(-19)">
      {[-18, 0, 18].map((offset, i) => <g key={offset} transform={`translate(${offset} ${-offset})`}>
        <rect x="-44" y="-55" width="88" height="113" rx="5" fill="#a64526" opacity=".78" />
        <rect x="-47" y="-60" width="88" height="114" rx="5" fill={`url(#${id}-glass)`} stroke="#ffe2b7" strokeWidth="1.4" />
        {i === 2 && <path d="M-30-34H22M-30-20H12M-30-6H24M-30 8H2" stroke="#ad4e29" strokeWidth="2" />}
      </g>)}
    </g>
  </svg>
  return <svg viewBox="0 0 560 270" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="block size-full" style={{ background: palette[0], color: palette[1] }}>
    <defs><radialGradient id={`${id}-ambient`} cx=".66" cy=".28" r=".74"><stop stopColor={palette[2]} stopOpacity=".85" /><stop offset="1" stopColor={palette[0]} stopOpacity="0" /></radialGradient></defs>
    <path d="M0 0h560v270H0z" fill={`url(#${id}-ambient)`} />
    <g fill="none" stroke="currentColor">
      {Array.from({ length: 21 }, (_, i) => <path key={i} d={`M${i * 28} 0v270 M0 ${i * 28}h560`} opacity=".13" />)}
      <path d="M25 52V24h28M507 24h28v28M25 218v28h28m454 0h28v-28" opacity=".55" />
      {kind === 'retrieval' && <g>
        <path d="M156 78h42l36 37h95l36-37h42M156 192h42l36-37h95l36 37h42M156 135h251" opacity=".7" />
        {[78, 135, 192].map(y => <g key={y}><rect x="122" y={y - 13} width="34" height="26" fill={palette[0]} /><rect x="407" y={y - 13} width="34" height="26" fill={palette[0]} /><path d={`M133 ${y}h12m273 0h12`} /></g>)}
        <path d="m280 69 76 66-76 66-76-66Z" fill={palette[0]} /><path d="m280 94 47 41-47 41-47-41Z" /><circle cx="280" cy="135" r="13" fill="currentColor" />
      </g>}
      {kind === 'leaf' && <g>
        <circle cx="280" cy="135" r="100" opacity=".45" /><circle cx="280" cy="135" r="82" opacity=".3" />
        <path d="M219 184c-16-92 65-126 142-121-3 77-41 149-129 128m-26 22L332 91m-98 98-4-54m24 38 52 2m-44-10-1-61m22 42 49-4m-30-15 1-37" strokeWidth="2" />
      </g>}
      {kind === 'signal' && <g>
        {[47, 73, 100].map(r => <circle key={r} cx="280" cy="135" r={r} opacity=".45" />)}
        <path d="M75 135h410M280 31v208" opacity=".55" />
        <path d="M84 135h45l10-10 13 18 13-8h35l18-31 19 65 19-87 23 105 19-76 17 39 15-15h39l14-12 16 12h74" strokeWidth="2" />
      </g>}
      {kind === 'fraud' && <g>
        <rect x="154" y="65" width="252" height="140" rx="13" />
        <path d="M154 97h252M183 169h46m-46 12h30" />
        {[277, 298, 319, 340, 361, 382].map((x, i) => <rect key={x} x={x} y={181 - [16, 31, 22, 49, 34, 70][i]} width="8" height={[16, 31, 22, 49, 34, 70][i]} fill="currentColor" />)}
      </g>}
      {kind === 'text' && <g>
        <rect x="129" y="58" width="107" height="155" /><rect x="328" y="89" width="107" height="90" />
        <path d="M149 86h63m-63 19h53m-53 19h63m-63 19h43m-43 19h63m-63 19h56m142-65h63m-63 19h49m-49 19h37m-132-20h59m-13-13 13 13-13 13" strokeWidth="2" />
      </g>}
    </g>
  </svg>
}

function BrowserFrame({ photo, sizes, zoom = false }: { photo: Project['photo']; sizes: string; zoom?: boolean }) {
  return <div className="overflow-hidden border border-[#2e2926] bg-[#2e2926]">
    <div aria-hidden="true" className="flex h-6 items-center gap-1.5 px-3"><span className="size-1.5 rounded-full bg-[#df8058]" /><span className="size-1.5 rounded-full bg-[#bb9a80]" /><span className="size-1.5 rounded-full bg-[#81756d]" /></div>
    <div className="aspect-[5/3]"><EditorialPhoto photo={photo} sizes={sizes} zoom={zoom} product /></div>
  </div>
}

function ProjectLinks({ project, caseStudy = false }: { project: Project; caseStudy?: boolean }) {
  return <div className="flex flex-wrap gap-2">
    <Button href={project.github} label={`GitHub — ${project.shortName}`} variant="outline">GitHub</Button>
    {project.demo && project.demoStatus !== 'unverified' && <Button href={project.demo} label={`Live demo — ${project.shortName}`} variant={caseStudy ? 'outline' : 'dark'}>Live demo</Button>}
    {caseStudy && <Button href={projectPath(project.slug)} label={`View case study — ${project.shortName}`}>View case study</Button>}
  </div>
}

function ProjectCard({ project, index, minimal }: { project: Project; index: number; minimal: boolean }) {
  return <article data-project-card={project.slug} className={`min-w-0 ${minimal ? '' : 'border border-line bg-white p-2 shadow-sm transition-shadow duration-200 hover:shadow-md focus-within:shadow-md'} ${index % 2 ? 'md:mt-12 lg:mt-18' : ''}`}>
    {project.preview && project.demo && <div data-project-window><LiveProjectPreview project={{ ...project, preview: project.preview, demo: project.demo }} /></div>}
    <Link href={projectPath(project.slug)} className="group block" aria-label={`View case study — ${project.shortName}`}>
      {(!project.preview || !project.demo) && <BrowserFrame photo={project.photo} sizes="(max-width: 767px) calc(100vw - 58px), (max-width: 1500px) 40vw, 600px" zoom />}
      <div className={`flex items-center justify-between gap-2 ${minimal ? 'mt-2 border-b border-line px-0.5 py-1.5' : 'px-2 pt-3'}`}>
        <div><h3 className={`leading-tight font-extrabold tracking-[-.05em] uppercase transition-colors group-hover:text-rust group-focus-visible:text-rust ${minimal ? 'text-[clamp(1.3rem,2.45vw,2.35rem)]' : 'text-[clamp(1.3rem,2.6vw,2rem)]'}`}>{minimal ? project.shortName : project.title}</h3><p className={`mt-0.5 ${mono} ${minimal ? 'text-muted' : 'text-rust'}`}>{minimal ? project.galleryCategory ?? project.category : project.category}</p></div>
        <span className="grid size-11 shrink-0 place-items-center bg-paper text-rust transition-colors duration-200 group-hover:bg-rust group-hover:text-white group-focus-visible:bg-rust group-focus-visible:text-white"><Icon className="size-4 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5 motion-safe:group-focus-visible:-translate-y-0.5 motion-safe:group-focus-visible:translate-x-0.5" /></span>
      </div>
    </Link>
    {!minimal && <div className="space-y-3 px-2 pt-2 pb-2">
      <p className="text-sm leading-relaxed text-muted">{project.summary}</p>
      <p className="border-l-2 border-rust pl-2 text-sm font-bold">{project.metric}</p>
      <Tags items={project.stack} />
      {project.archived && <p className="text-sm font-medium text-muted">Archived application screenshot</p>}
      {project.demoStatus === 'unverified' && <p className="text-sm font-medium text-muted">Live deployment not verified</p>}
      <ProjectLinks project={project} caseStudy />
    </div>}
  </article>
}

function ProjectGrid({ featured = false }: { featured?: boolean }) {
  const [category, setCategory] = useState<(typeof projectFilters)[number]>('All Projects')
  const { projects } = useCatalog()
  const visible = projects.filter(project => featured ? project.featured : category === 'All Projects' || project.filters.includes(category))
  return <>
    {!featured && <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter projects">
      {projectFilters.map(item => <button type="button" key={item} aria-pressed={item === category} onClick={() => setCategory(item)} className={`min-h-11 cursor-pointer border px-3.5 text-sm font-bold ${item === category ? 'border-ink bg-ink text-white' : 'border-line hover:bg-white'}`}>{item}</button>)}
      <span className="flex min-h-11 items-center text-sm text-muted" role="status">{visible.length} {visible.length === 1 ? 'project' : 'projects'} shown</span>
    </div>}
    {!visible.length && <p className="border border-line bg-white p-5 text-muted">No published projects match this selection.</p>}
    <div className={`grid items-start md:grid-cols-2 ${featured ? 'gap-x-7 gap-y-8 lg:gap-x-12 lg:gap-y-12' : 'gap-x-5 gap-y-7 md:gap-y-10'}`}>{visible.map((project, index) => <ProjectCard key={project.slug} project={project} index={index} minimal={featured} />)}</div>
  </>
}

function ServiceList({ compact = false }: { compact?: boolean }) {
  if (compact) return <div className="mt-10 border-t border-line md:mt-14">
    {services.map(([name, text, tags, slug, photo], i) => (
      <article key={name} data-reveal className="group grid items-start gap-4 border-b border-line py-6 transition-colors hover:border-rust focus-within:border-rust sm:grid-cols-[.8fr_1fr] md:grid-cols-[.28fr_1fr_.85fr] md:gap-7 md:py-9">
        <p className={`${mono} flex items-center gap-2 text-rust sm:col-span-2 md:col-span-1`}><Icon type="mark" className="size-4" /> 00{i + 1}</p>
        <div><h3 className="text-2xl leading-none font-extrabold tracking-[-.05em] uppercase group-hover:text-rust group-focus-within:text-rust">{name}</h3><p className="mt-3 mb-4 max-w-md leading-relaxed text-muted">{text}</p><Tags items={tags} /></div>
        <figure><Link href={projectPath(slug)} aria-label={`View project for ${name}`} className="relative block aspect-[1.65] overflow-hidden"><EditorialPhoto photo={photo} sizes="(max-width: 639px) 90vw, (max-width: 767px) 50vw, 34vw" zoom decorative /><span className="absolute right-2 bottom-2 grid size-11 place-items-center bg-white text-rust"><Icon className="size-4" /></span></Link>{name === 'Computer Vision' && <figcaption className="text-muted"><PhotoCredit credit="vision" /></figcaption>}</figure>
      </article>
    ))}
  </div>
  return <div className="grid gap-4">
    {services.map(([name, text, tags, slug, photo], i) => <article key={name} className="group relative grid gap-5 border border-line bg-white p-5 transition-colors hover:border-rust focus-within:border-rust sm:p-8 md:grid-cols-2 md:gap-8 lg:sticky lg:top-4 lg:min-h-110 lg:p-10 motion-reduce:static">
      <div><Kicker>Service / 00{i + 1}</Kicker><h2 data-reveal className="mt-4 max-w-md text-[clamp(2.25rem,5.1vw,5.1rem)] leading-[.88] font-extrabold tracking-[-.077em] uppercase [overflow-wrap:anywhere] group-hover:text-rust group-focus-within:text-rust">{name}</h2></div>
      <div className="self-center"><p className="mb-4 max-w-sm text-lg leading-tight font-bold uppercase sm:text-xl">{text}</p><Button href={projectPath(slug)} variant="outline">View project</Button></div>
      <figure><div className="aspect-[1.85] overflow-hidden"><EditorialPhoto photo={photo} sizes="(max-width: 767px) 85vw, 40vw" zoom /></div>{name === 'Computer Vision' && <figcaption className="text-muted"><PhotoCredit credit="vision" /></figcaption>}</figure>
      <div className="self-end"><Tags items={tags} /></div>
    </article>)}
  </div>
}

function ArticleList({ preview = false }: { preview?: boolean }) {
  const [count, setCount] = useState(6)
  return <>
    <div className={`grid gap-3 ${preview ? 'md:grid-cols-[1.18fr_.82fr]' : 'md:grid-cols-2'}`}>{articles.slice(0, preview ? 3 : count).map(([slug, name, category], i) => <Link data-reveal key={slug} href={`/blogs/${slug}`} className={`group flex min-w-0 flex-col gap-3 border border-line bg-white p-3 hover:border-rust ${preview && i === 0 ? 'md:row-span-2' : ''}`}><span className="flex items-start justify-between gap-2"><span className="text-xl leading-tight font-extrabold tracking-[-.045em] uppercase group-hover:text-rust">{name}</span><Icon className="text-rust" /></span>
      <div className={`relative grow overflow-hidden ${preview && i > 0 ? 'aspect-[3.05]' : 'aspect-[1.8]'}`}><EditorialPhoto photo={articleCovers[slug]} sizes="(max-width: 767px) 90vw, 45vw" zoom /><span className={`${mono} absolute top-2 left-2 bg-white px-2 py-1 text-rust`}>{category}</span></div><span className="text-sm text-muted">Editorial sample · Undated</span>
    </Link>)}</div>
    {!preview && count < articles.length && <button onClick={() => setCount(articles.length)} type="button" className={`${action} mt-5 cursor-pointer border border-line bg-[#ebebeb] hover:bg-rust hover:text-white`}>Load more <span className="grid size-8 place-items-center bg-rust text-white"><Icon type="down" className="size-4" /></span></button>}
  </>
}

function Footer() {
  const { content: { settings: profile } } = useCatalog()
  return <footer className="bg-paper">
    <div className={`${wrap} border-t border-line pt-14 pb-9 md:pt-19`}>
      <div data-reveal className="grid gap-5 pb-8 md:grid-cols-[1fr_.8fr] md:items-start md:pb-13">
        <div><Kicker>Get in touch</Kicker><p className="mt-3 max-w-[365px] leading-relaxed text-muted">{profile.role}</p><a className="inline-flex min-h-11 items-center gap-2 break-all font-semibold hover:underline" href={`mailto:${profile.email}`}>{profile.email}<Icon className="size-4 text-rust" /></a></div>
        <div className="md:justify-self-end"><NewsletterForm /></div>
      </div>
      <div data-reveal className="grid gap-x-8 gap-y-7 border-t border-line pt-6 md:grid-cols-[auto_auto_1fr] md:items-end">
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 md:grid md:grid-cols-2"><p className={`${mono} col-span-full w-full text-muted`}>Navigation</p>{navigation.map(([name, href]) => <Link className="inline-flex min-h-11 items-center text-sm font-semibold hover:text-rust hover:underline" key={href} href={href}>{name}</Link>)}</nav>
        <nav aria-label="Social profiles" className="flex flex-wrap gap-x-5 md:grid"><p className={`${mono} w-full text-muted`}>Socials</p>{profile.socials.map(([name, url]) => <a className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold hover:text-rust hover:underline" key={name} href={url}>{name}<Icon className="size-3.5 text-rust" /></a>)}</nav>
        <Link href="/" className="row-start-3 w-fit max-w-full text-[clamp(2.65rem,10.8vw,9rem)] leading-[.88] font-black tracking-[-.09em] whitespace-nowrap [word-spacing:.12em] md:row-auto md:justify-self-end md:text-[clamp(2.1rem,8vw,9rem)]" aria-label={`${profile.name}, home`}>{profile.name}<span className="ml-1 align-top text-[.24em] text-rust">✳</span></Link>
      </div>
    </div>
    <div className="bg-ink px-5 py-3.5 text-center text-sm text-white">© {new Date().getFullYear()} {profile.name} · Engineering portfolio</div>
  </footer>
}

function Results() {
  const catalog = useCatalog()
  const spotlight = catalog.projects.find(project => project.slug === projects[0].slug)
  const { settings: profile } = catalog.content
  return <section className={`${wrap} ${pad}`}>
    <SectionHeading label="Results / Validation">Focused on<br />engineering that<br /><span className="text-muted">delivers results.</span></SectionHeading>
    <div className="mt-8 grid gap-3 md:grid-cols-[.78fr_1.12fr_.9fr]">
      <div className="grid gap-3">
        {[[96.94, 2, '%', 'AgriVision EfficientNetB0 · notebook validation accuracy'], [54305, 0, '', 'Labeled PlantVillage leaf images']].map(([number, decimals, suffix, label]) => <article key={label} data-reveal className="border border-line bg-white p-5"><Kicker>Model evaluation</Kicker><p className="mt-7 text-5xl font-black tracking-[-.075em] lg:text-6xl"><span data-count={number} data-decimals={decimals}>{Number(number).toLocaleString('en-US')}</span>{suffix}</p><p className="mt-2 text-sm text-muted">{label}</p></article>)}
      </div>
      {spotlight && <article data-reveal className="relative isolate flex min-h-66 flex-col justify-end overflow-hidden bg-[#61271e] p-5 text-white">
        <div className="absolute inset-0 -z-20"><EditorialPhoto photo={workspacePhotos.resultsDocuments} sizes="(max-width: 767px) 90vw, 32vw" decorative /></div><div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#200e0b] via-[#200e0b]/90 to-[#200e0b]/24" />
        <Kicker onPhoto>Project case study</Kicker><h3 className="mt-2 text-3xl font-extrabold tracking-tight">{spotlight.title}</h3><p className="mt-2 text-sm leading-relaxed text-white">{spotlight.summary}</p><Link href={projectPath(spotlight.slug)} className="mt-1 flex min-h-11 w-fit items-center gap-2 text-sm font-bold hover:underline">Read case study<Icon className="size-4" /></Link>
      </article>}
      <div className="flex flex-col gap-3">
        <div className="relative min-h-35 grow overflow-hidden bg-ink"><EditorialPhoto photo={workspacePhotos.resultsReliability} sizes="(min-width: 768px) 28vw, 90vw" /></div>
        <article data-reveal className="border border-line bg-white p-5"><Kicker>Reliability</Kicker><p className="mt-4 text-3xl font-black tracking-tight">30/30 tests</p><p className="mt-2 text-sm text-muted">Local test suite for the AIVI session orchestrator.</p></article>
      </div>
    </div>
    {profile.video ? <video className="mt-8 aspect-video w-full bg-ink" aria-label="Engineering workflow video" controls playsInline preload="none" poster={profile.videoPoster || undefined} src={profile.video}>{profile.videoCaptions && <track kind="captions" src={profile.videoCaptions} srcLang="en" label="English" />}</video> : spotlight && <Link href={spotlight.demo && !spotlight.demoStatus ? spotlight.demo : projectPath(spotlight.slug)} className="group relative isolate mt-8 flex min-h-48 w-full items-end overflow-hidden bg-ink p-5 text-white sm:aspect-[2.3] sm:p-7"><div className="absolute inset-0 -z-20"><EditorialPhoto photo={workspacePhotos.resultsDemo} sizes="(max-width: 767px) 90vw, 80vw" zoom decorative /></div><div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/55 to-black/15" /><span><span className={`${mono} block text-orange`}>Document intelligence / {spotlight.demo && !spotlight.demoStatus ? 'Live demo' : 'Case study'}</span><span className="mt-1 flex items-center gap-3 text-2xl font-bold">Explore {spotlight.shortName}<Icon /></span></span></Link>}
  </section>
}

function Collaboration() {
  const [mode, setMode] = useState(0)
  const options = [
    { label: 'Full-time', title: 'Engineering roles', body: 'Share your team’s focus, the role and the problems you’re working on.', points: ['Applied AI and ML engineering', 'Backend and API development', 'Model evaluation and deployment'] },
    { label: 'Project-based', title: 'Project collaboration', body: 'Share your goals, technical constraints and any existing work.', points: ['Define the problem and evaluation criteria', 'Discuss an implementation and validation plan', 'Agree on the scope before starting'] },
  ]
  const selected = options[mode]
  return <section className="border-y border-line">
    <div className={`${wrap} ${pad}`}>
      <SectionHeading label="Collaboration">Open to<br /><span className="text-muted">opportunities.</span></SectionHeading>
      <div role="group" aria-label="Engagement type" className="mt-6 flex w-fit flex-wrap bg-[#e8e8e8] md:ml-auto">{options.map((option, index) => <button key={option.label} type="button" aria-pressed={mode === index} onClick={() => setMode(index)} className={`min-h-11 cursor-pointer px-4 text-sm font-bold uppercase ${mode === index ? 'bg-ink text-white' : 'hover:text-rust'}`}>{option.label}</button>)}</div>
      <div key={mode} className="mt-3 grid gap-2 motion-safe:[&>article]:animate-panel-in motion-safe:[&>article:nth-child(2)]:[animation-delay:65ms] md:grid-cols-[.8fr_1.2fr]">
        <article className="flex min-h-46 flex-col bg-ink p-6 text-white"><Kicker light>{selected.label}</Kicker><h3 className="mt-4 text-3xl font-extrabold tracking-tight uppercase">{selected.title}</h3><p className="mt-auto pt-6 leading-relaxed text-[#ddd]">{selected.body}</p></article>
        <article className="bg-ink p-6 text-white"><Kicker light>What we can discuss</Kicker><ul className="my-5 grid gap-2">{selected.points.map(point => <li key={point} className="flex items-center gap-2"><Icon type="mark" className="size-4 text-orange" />{point}</li>)}</ul><Button href="/contact" variant="outline">Get in touch</Button></article>
      </div>
    </div>
  </section>
}

function ContactBanner() {
  const { content: { settings: profile } } = useCatalog()
  return <section className={`${wrap} pb-16 pt-8 md:pb-24 md:pt-13`}>
    <div data-contact-art className="relative isolate grid items-center gap-8 overflow-hidden rounded-sm bg-[#371917] p-5 sm:p-8 md:grid-cols-[1fr_1fr] md:p-12 lg:gap-13">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10"><EditorialPhoto photo={workspacePhotos.contact} sizes="(max-width: 767px) 90vw, (max-width: 1500px) 79vw, 1200px" decorative parallax /><span className="absolute inset-0 bg-gradient-to-r from-[#281612]/80 to-[#1c0f0b]/80" /></div>
      <div className="md:order-2"><Kicker light>Start a conversation</Kicker><h2 data-reveal className="mt-4 text-[clamp(2.35rem,4.9vw,5.1rem)] leading-[.91] font-extrabold tracking-[-.085em] text-white uppercase">Let’s create<br /> together.</h2><Icon type="mark" className="mt-5 size-7 text-orange" /><p className="mt-2 max-w-xs text-white">Tell me what you’re building and where you’d like help.</p></div>
      <div data-reveal className="border-[5px] border-white md:order-1"><div className="bg-[#271311]/80 px-4 py-3 font-bold text-white">{profile.name}<span className="ml-1 text-orange">✳</span></div><MessageForm compact /></div>
    </div>
  </section>
}

function Home() {
  const { projects, content: { settings: profile, experience } } = useCatalog()
  return <>
    <Hero />
    <section className={`${wrap} ${pad}`}>
      <div className="grid gap-5 md:grid-cols-[.33fr_1fr] md:items-start"><Kicker>01 / About my work</Kicker><h2 data-reveal className={title}>My impact through<br /><span className="text-muted">intelligent engineering.</span></h2></div>
      <div className="mt-8 grid items-end gap-6 md:mt-12 md:grid-cols-[.78fr_1fr] md:gap-12">
        <figure className="max-w-lg"><div className="aspect-[1.95] overflow-hidden border-[5px] border-white md:aspect-[1.82]"><EditorialPhoto photo={workspacePhotos.about} sizes="(max-width: 560px) 90vw, 512px" parallax /></div><figcaption className="mt-2 text-sm text-muted">Development workspace · Editorial photograph</figcaption></figure>
        <div><p className="max-w-[490px] text-lg leading-relaxed text-muted">{profile.summary}</p><div className="mt-5 grid grid-cols-2 gap-2">{[[projects.length, 'Portfolio projects'], [experience.length, 'Internships']].map(([number, label]) => <div key={label} className="border border-line bg-white p-3"><p className="text-3xl font-extrabold" data-count={number}>{number}</p><p className="text-sm text-muted">{label}</p></div>)}</div><div className="mt-5 flex flex-wrap gap-2"><Button href="/about" variant="outline">More about me</Button><Button href="/about#experience" variant="outline">Internship documents</Button></div></div>
      </div>
    </section>
    <section className={`${wrap} ${pad}`} id="selected-projects">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5 md:mb-12"><div><SectionHeading label="02 / Selected work">Live<br /><span data-motion-accent className="text-muted">projects.</span></SectionHeading></div><p className={`${mono} border-t border-rust pt-2 text-muted`}>01–04 / Software in use</p></div>
      <ProjectGrid featured />
      <div className="mt-9"><Button href="/projects" variant="outline">View All Projects</Button></div>
    </section>
    <section className="border-y border-line bg-[#f9f9f9]">
      <div className={`${wrap} ${pad}`}>
        <div className="grid gap-5 md:grid-cols-[.33fr_1fr] md:items-start"><Kicker>03 / Services</Kicker><h2 data-reveal className={title}>Powerful<br />engineering services<br /><span className="text-muted">for real-world impact.</span></h2></div>
        <ServiceList compact />
        <div className="mt-6"><Button href="/services" variant="outline">Explore services</Button></div>
      </div>
    </section>
    <section className="border-y border-line">
      <div className={`${wrap} ${pad}`}><div className="flex flex-col items-center text-center"><Kicker>04 / Engineering process</Kicker><h2 data-reveal className={`${title} mt-4`}>Engineering process<br /><span className="text-muted">that works.</span></h2></div>
        <div className="mt-8 grid gap-2 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4">{process.map(([name, text], i) => <article key={name} data-reveal className={`group flex min-h-50 flex-col bg-ink p-5 text-paper transition-colors hover:bg-[#222] ${i % 2 === 1 ? 'lg:mt-8' : 'lg:mb-8'}`}><Icon type="mark" className="text-orange transition-transform group-hover:rotate-45" /><h3 className="mt-3 text-xl font-extrabold tracking-[-.04em] uppercase">{name}</h3><p className="mt-auto pt-7 text-sm leading-relaxed text-[#e1dedb]">{text}</p></article>)}</div>
      </div>
    </section>
    <Collaboration />
    <section className="border-t border-line"><div className={`${wrap} ${pad}`}><div className="mb-7 flex flex-wrap items-end justify-between gap-5"><div><SectionHeading label="06 / Field notes">Latest<br /><span className="text-muted">technical insights.</span></SectionHeading><p className="mt-4 text-muted">Editorial samples from the original portfolio.</p></div><Button href="/blogs" variant="outline">All notes</Button></div><ArticleList preview /></div></section>
    <ContactBanner />
  </>
}

function InternshipDocuments({ job }: { job: Catalog['content']['experience'][number] }) {
  const [imageFailed, setImageFailed] = useState(false)
  const { content: { settings: profile } } = useCatalog()
  const certificate = job.documents.find(document => document.length === 3)

  return <div className="mt-6 border-t border-line pt-4">
    <h4 className={`${mono} text-rust`}>Internship documents</h4>
    {certificate && <div className="mt-3 border border-line bg-white">
      {imageFailed
        ? <p className="p-4 text-center text-sm text-muted">Certificate preview unavailable. Use the document links below.</p>
        : <Image src={`${portfolioAttachmentPath}${certificate[1]}`} alt={`Internship completion certificate for ${profile.name} from ${job.company}`} width={certificate[2].width} height={certificate[2].height} sizes="(min-width: 768px) 45vw, 90vw" onError={() => setImageFailed(true)} className="h-auto w-full" />}
    </div>}
    <ul className="mt-2 divide-y divide-line">
      {job.documents.map(([name, file]) => {
        const format = file.endsWith('.pdf') ? 'PDF' : 'JPG'
        return <li key={file}><a href={`${portfolioAttachmentPath}${file}`} target="_blank" rel="noopener noreferrer" aria-label={`${name} — ${job.company} (${format}, opens in a new tab)`} className="group flex min-h-11 items-center justify-between gap-3 py-2 text-sm font-bold hover:text-rust focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rust">
          <span className="group-hover:underline">{name}</span><span aria-hidden="true" className="flex shrink-0 items-center gap-2 text-muted">{format}<Icon className="size-4 text-rust" /></span>
        </a></li>
      })}
    </ul>
  </div>
}

function About() {
  const [portraitFailed, setPortraitFailed] = useState(false)
  const { content: { settings: profile, certifications: credentials, education, experience, skills } } = useCatalog()
  return <>
    <PageHeading label={`${profile.name} / About`} name="About me" />
    <div className="grid grid-cols-2 gap-1 md:grid-cols-4">
      {[workspacePhotos.aboutDesk, null, workspacePhotos.aboutNetworks, workspacePhotos.aboutNotebook].map(photo => <div key={photo?.src ?? 'portrait'} className="group relative aspect-[1.1] overflow-hidden bg-[#a73720]">{photo ? <EditorialPhoto photo={photo} sizes="(min-width:768px) 25vw, 50vw" zoom /> : !portraitFailed ? <Image src={profile.portraitArtwork} alt={`${profile.portraitAlt} against an orange AI Engineer backdrop`} fill sizes="(min-width:768px) 25vw, 50vw" onError={() => setPortraitFailed(true)} className="object-cover object-[center_27%]" /> : <Artwork kind="text" />}</div>)}
    </div>
    <section className={`${wrap} ${pad} grid gap-5 md:grid-cols-[.33fr_1fr] md:items-start`}><Kicker>Personal philosophy</Kicker><div><h2 data-reveal className={title}>Technology should create<br /><span className="text-muted">meaningful impact.</span></h2><p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{profile.summary}</p></div></section>
    <section className="bg-ink text-white"><div className={`${wrap} ${pad}`}>
      <div className="grid gap-5 md:grid-cols-[.33fr_1fr] md:items-start"><Kicker light>Education & credentials</Kicker><h2 data-reveal className={`${title} [overflow-wrap:anywhere]`}>{profile.name}<br /> achievements<span className="text-orange">.</span></h2></div>
      <figure className="mt-8 max-w-[800px]"><div className="aspect-[800/407] overflow-hidden"><EditorialPhoto photo={workspacePhotos.education} sizes="(max-width: 860px) 90vw, 800px" /></div><figcaption className="mt-2 text-sm text-[#ddd]"><span className="block">Vivekananda Library · Maharshi Dayanand University, Rohtak</span><PhotoCredit credit="education" /></figcaption></figure>
      <div className="mt-8 grid gap-x-6 gap-y-4 md:mt-13 md:grid-cols-2">{credentials.map(([name, issuer, year]) => <article data-reveal key={name} className="grid grid-cols-[64px_1fr] gap-4 border-b border-white/25 py-3 sm:grid-cols-[87px_1fr]"><div className="grid aspect-square place-items-center self-start bg-[#242424]"><Icon type="mark" className="size-7 text-orange" /></div><div><h3 className="text-lg leading-tight font-extrabold uppercase">{name}</h3><p className="mt-3 border-t border-white/20 pt-2 text-sm text-[#ddd]">{issuer} / {year}</p></div></article>)}</div>
      <div className="mt-8 grid gap-5 md:grid-cols-2"><div><h3 className="font-bold">{education[0]}</h3><p className="mt-1 space-y-1 text-sm text-[#ddd]">{education.slice(1).map(line => <span key={line} className="block">{line}</span>)}</p></div><ul className="list-disc space-y-2 pl-5 text-sm text-[#ddd]">{achievements.map(item => <li key={item}>{item}</li>)}</ul></div>
      <div className="mt-5"><Button href={profile.resume} variant="light" icon="download" download>Download résumé</Button></div>
    </div></section>
    <section id="experience" className={`${wrap} ${pad} scroll-mt-20`}><div className="mb-7"><SectionHeading label="Career / Experience">Purpose-driven<br /><span className="text-muted">engineering experience.</span></SectionHeading></div>
      <div className="grid gap-4 md:grid-cols-2">{experience.map((job, i) => <article key={job.company} data-reveal className={`min-w-0 border border-line bg-white/55 p-4 sm:p-5 ${i ? 'md:mt-10' : 'md:mb-10'}`}><figure className="mb-5"><div className="aspect-[5/3] overflow-hidden"><EditorialPhoto photo={job.photo} sizes="(max-width: 767px) 90vw, 40vw" /></div><figcaption className="mt-2 text-sm text-muted">{job.photoCaption}{job.company === 'Suvidha Foundation' && <PhotoCredit credit="suvidha" />}</figcaption></figure><p className={`${mono} text-rust`}>{job.dates}</p><h3 className="mt-3 text-3xl leading-none font-bold tracking-tight">{job.role}</h3><p className="mt-1 text-lg font-semibold">{job.company}</p><ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-muted">{job.details.map(detail => <li key={detail}>{detail}</li>)}</ul><InternshipDocuments job={job} /></article>)}</div>
    </section>
    <section className={`${wrap} pb-14`}><div className="grid items-end gap-5 md:grid-cols-[1fr_.68fr]"><div><SectionHeading label="Toolkit">Technical skills</SectionHeading></div><figure><div className="aspect-[2.6] overflow-hidden"><EditorialPhoto photo={workspacePhotos.skills} sizes="(max-width: 767px) 90vw, 32vw" /></div><figcaption className="mt-2 text-sm text-muted">Computing infrastructure · Editorial photograph</figcaption></figure></div><div className="mt-7 grid gap-3 md:grid-cols-2 lg:grid-cols-3">{skills.map(([name, items]) => <div key={name} className="border border-line p-4"><h3 className="mb-3 text-xl font-bold">{name}</h3><Tags items={items} /></div>)}</div></section>
    <Results /><FrequentlyAsked /><ContactBanner />
  </>
}

function ProjectDetail({ project }: { project: Project }) {
  const { projects } = useCatalog()
  const index = projects.indexOf(project)
  const previous = projects[(index + projects.length - 1) % projects.length]
  const next = projects[(index + 1) % projects.length]
  const { audience, dataset, decision, next: nextStep, scores } = project.caseStudy
  const subheading = 'text-2xl font-extrabold tracking-tight'
  return <>
    <div data-project-entry><PageHeading label={`Case study ${String(index + 1).padStart(2, '0')} / ${project.category}`} name={project.title} description={project.summary} /></div>
    <article className={`${wrap} pb-17`}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Button variant="outline" href="/projects" icon="back">Back to projects</Button>
        <ProjectLinks project={project} />
      </div>
      <div data-project-entry>
        {project.preview && project.demo
        ? <LiveProjectPreview project={{ ...project, preview: project.preview, demo: project.demo }} />
        : <figure><BrowserFrame photo={project.photo} sizes="(max-width: 767px) 90vw, (max-width: 1500px) 80vw, 1200px" /><figcaption className="mt-2 text-sm text-muted">{project.archived ? 'Archived application screenshot · GitHub README' : project.demoStatus === 'unverified' ? 'Previously captured application screenshot · live deployment not verified' : 'Application screenshot · public interface'}</figcaption></figure>}
      </div>
      <section className="mt-12 grid gap-5 border-t border-line pt-7 md:grid-cols-[.45fr_1fr]">
        <div><Kicker>01 / Overview</Kicker><h2 data-reveal className={`${subheading} mt-2`}>The brief</h2></div>
        <dl className="grid gap-5 sm:grid-cols-2">{[['Problem', project.problem], ['Intended users', audience], ['Solution', project.objective], ['Deployment', project.deployment]].map(([label, copy]) => <div key={label}><dt className="font-bold">{label}</dt><dd className="mt-1 leading-relaxed text-muted">{copy}</dd></div>)}</dl>
      </section>
      <section className="mt-10 bg-ink p-5 text-white sm:p-8">
        <Kicker light>02 / Request flow</Kicker><h2 data-reveal className="mt-2 text-3xl font-extrabold tracking-tight">System architecture</h2>
        <ol aria-label="System architecture, in order" className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{project.architecture.map((stage, i) => <li key={stage} data-reveal className="relative flex min-h-24 flex-col gap-2 border border-white/25 p-3"><span className={`${mono} text-orange`}>{String(i + 1).padStart(2, '0')}</span><span className="pr-2 font-semibold">{stage}</span>{i < project.architecture.length - 1 && <Icon aria-hidden="true" className="absolute top-3 right-2 size-4 text-orange" />}</li>)}</ol>
      </section>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section data-reveal className="border-t border-line pt-4"><h2 className={subheading}>AI/ML pipeline</h2><p className="mt-2 leading-relaxed text-muted">{project.pipeline}</p></section>
        <section data-reveal className="border-t border-line pt-4"><h2 className={subheading}>Dataset and model</h2><p className="mt-2 leading-relaxed text-muted">{dataset}</p></section>
        <section data-reveal className="border-t border-line pt-4"><h2 className={subheading}>Technology stack</h2><div className="mt-3"><Tags items={project.stack} /></div></section>
        <section data-reveal className="border-t border-line pt-4"><h2 className={subheading}>Features</h2><ul className="mt-2 list-disc space-y-1 pl-5 text-muted">{project.features.map(item => <li key={item}>{item}</li>)}</ul></section>
      </div>
      <section className="mt-10 border border-line bg-white p-5 sm:p-8">
        <Kicker>03 / Evidence</Kicker><h2 data-reveal className={`${subheading} mt-2`}>Performance and results</h2>
        <p className="mt-3 max-w-3xl leading-relaxed text-muted">{project.evaluation}</p>
        {scores && <figure className="mt-5 max-w-2xl">
          <figcaption className="font-bold">{scores.split}<span className="ml-2 font-normal text-muted">· 0–100%</span></figcaption>
          <ul className="mt-3 space-y-3">{scores.values.map(({ label, percent }) => <li key={label}><div className="mb-1 flex justify-between gap-2 text-sm font-semibold"><span>{label}</span><span>{percent.toFixed(2)}%</span></div><div aria-hidden="true" className="h-2.5 bg-paper"><div className="h-full bg-rust" style={{ width: `${percent}%` }} /></div></li>)}</ul>
        </figure>}
      </section>
      {(project.preview || project.extra?.length || project.context) && <section className="mt-11 border-t border-line pt-6">
        <Kicker>04 / Demonstration</Kicker><h2 data-reveal className={`${subheading} mt-2`}>Screenshots and field context</h2>
        <div className={`mt-4 grid items-start gap-4 ${project.context && project.preview ? 'md:grid-cols-2' : ''}`}>
          {project.preview && <figure><BrowserFrame photo={project.photo} sizes="(max-width: 767px) 90vw, 42vw" /><figcaption className="mt-2 text-sm text-muted">Captured application interface · Live preview above</figcaption></figure>}
          {project.context && <figure className="group border border-line bg-white p-2"><div className="aspect-[1.65] overflow-hidden"><EditorialPhoto photo={project.context.photo} sizes="(max-width: 767px) 90vw, 42vw" zoom parallax /></div><figcaption className="p-2 text-sm text-muted">{project.context.caption}{project.context.credit && <PhotoCredit credit={project.context.credit} />}</figcaption></figure>}
          {project.extra?.map(({ photo, caption }) => <figure key={photo.src} className="max-w-4xl"><BrowserFrame photo={photo} sizes="(max-width: 767px) 90vw, 850px" /><figcaption className="mt-2 text-sm text-muted">{caption}</figcaption></figure>)}
        </div>
      </section>}
      <div className="mt-11 grid gap-7 border-t border-line pt-6 md:grid-cols-2">
        <section data-reveal><h2 className={subheading}>Challenges and solutions</h2><p className="mt-2 leading-relaxed text-muted">{decision}</p><p className="mt-2 leading-relaxed text-muted">{project.limitations}</p></section>
        <section data-reveal><h2 className={subheading}>Outcome and next steps</h2><p className="mt-2 leading-relaxed text-muted">{project.summary}</p><p className="mt-2 leading-relaxed text-muted">{nextStep}</p></section>
      </div>
      <nav aria-label="Previous and next project" className="mt-12 grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
        {([['Previous project', previous, 'back'], ['Next project', next, 'arrow']] as const).map(([label, item, icon]) => <Link key={label} href={projectPath(item.slug)} className="group grid min-h-24 grid-cols-[4.5rem_1fr_auto] items-center gap-3 border border-line bg-white p-3 transition-colors hover:border-rust sm:grid-cols-[6rem_1fr_auto]">
          <div className="aspect-[1.5] overflow-hidden"><EditorialPhoto photo={item.photo} sizes="96px" decorative product /></div>
          <span className="min-w-0"><span className={`${mono} block text-muted`}>{label}</span><span className="mt-0.5 block font-extrabold group-hover:text-rust">{item.shortName}</span></span>
          <Icon type={icon} className="text-rust motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
        </Link>)}
      </nav>
    </article>
  </>
}

const faq = [
  ['What services do you offer?', 'My portfolio covers applied AI, machine learning, generative AI, backend engineering, web interfaces and data preparation. See Services for related projects.'],
  ['What is your typical development process?', 'I define the problem and success criteria, plan the data and system interfaces, build in stages, and evaluate the result.'],
  ['Will I be involved during development?', 'We can agree up front on when to review prototypes and exchange feedback.'],
  ['What technologies do you work with?', 'My projects use Python, SQL, FastAPI, PyTorch, TensorFlow, LangChain and related tools. The About page lists my technical skills.'],
  ['Do you provide testing and ongoing support?', 'Testing is part of my development process. Ongoing support would need to be agreed as part of the scope.'],
  ['Are you available for freelance or full-time opportunities?', 'Use the contact form to describe the role or project and discuss availability.'],
]

function FrequentlyAsked() {
  const [open, setOpen] = useState<number | null>(0)
  const id = useId()
  return <section className="border-t border-line"><div className={`${wrap} ${pad} grid gap-8 md:grid-cols-[.9fr_1.1fr]`}><div><Kicker>Contact / FAQ</Kicker><h2 data-reveal className="mt-4 text-[clamp(2.15rem,5.1vw,5.15rem)] leading-[.9] font-extrabold tracking-[-.075em] uppercase [overflow-wrap:anywhere]">Frequently<br /><span className="text-muted">asked questions.</span></h2></div>
    <div className="grid content-start gap-2">{faq.map(([question, answer], i) => <div data-reveal key={question} className="border border-line bg-white"><h3><button type="button" aria-expanded={open === i} aria-controls={`${id}-${i}`} onClick={() => setOpen(open === i ? null : i)} className="group flex min-h-13 w-full cursor-pointer items-center justify-between gap-3 px-3 py-2 text-left text-sm font-bold uppercase transition-colors hover:text-rust"><span>0{i + 1} / {question}</span><span aria-hidden="true" className="relative grid size-5 shrink-0 place-items-center text-rust before:absolute before:h-0.5 before:w-3 before:bg-current after:absolute after:h-3 after:w-0.5 after:bg-current motion-safe:after:transition-transform motion-safe:after:duration-300 group-aria-expanded:after:scale-y-0" /></button></h3><div id={`${id}-${i}`} inert={open !== i} className={`grid motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-450 motion-safe:ease-editorial ${open === i ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}><div className="overflow-hidden"><p className="px-3 pb-4 leading-relaxed text-muted">{answer}</p></div></div></div>)}</div>
  </div></section>
}

function Contact() {
  const { content: { settings: profile } } = useCatalog()
  return <>
    <PageHeading label={`${profile.name} / Contact`} name="Contact me" />
    <section className={`${wrap} grid gap-6 pb-14 md:grid-cols-[.65fr_1.35fr] md:pb-20`}><div><SectionHeading label="Contact information">Get in<br /><span className="text-muted">touch.</span></SectionHeading></div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">{[
        { label: 'Location', value: profile.location },
        { label: 'Availability', value: 'Inquire about availability', href: '#message' },
        { label: 'Email', value: profile.email, href: `mailto:${profile.email}` },
        { label: 'Phone', value: profile.phone, href: `tel:${profile.phone.replace(/\s/g, '')}` },
      ].map(item => <div className="flex min-h-27 min-w-0 flex-col justify-between gap-2 bg-[#e9e9e9] p-4" key={item.label}><p className={`${mono} text-muted`}>{item.label}</p>{item.href ? <a href={item.href} className="inline-flex min-h-11 items-center gap-2 break-all font-bold hover:text-rust">{item.value}<Icon className="size-4" /></a> : <p className="font-bold">{item.value}</p>}</div>)}</div>
    </section>
    <section id="message" className="bg-ink py-12 text-paper md:py-17"><div className={wrap}>
      <div className="mb-6 grid items-end gap-5 md:grid-cols-[1fr_.52fr]"><div><Kicker light>Start a conversation</Kicker><h2 data-reveal className={`${title} mt-4`}>Let’s build something<br /> together<span className="text-orange">.</span></h2></div><div className="aspect-[2.4] overflow-hidden border border-white/20"><EditorialPhoto photo={workspacePhotos.contactDesk} sizes="(max-width: 767px) 90vw, 28vw" parallax /></div></div><MessageForm />
    </div></section>
    <FrequentlyAsked />
  </>
}

export default function Portfolio({ path, catalog }: { path: string; catalog: Catalog }) {
  const { projects } = catalog
  const project = projects.find(item => path === projectPath(item.slug))
  const article = articles.find(item => path === `/blogs/${item[0]}`)

  let content: ReactNode
  if (path === '/') content = <Home />
  else if (path === '/about') content = <About />
  else if (path === '/services') content = <><PageHeading label="02 / Areas of practice" name="Services" description="Applied AI and software engineering, from data preparation to model deployment." /><section className={`${wrap} pb-16`}><ServiceList /></section><ContactBanner /></>
  else if (path === '/projects') content = <><PageHeading label="03 / Project gallery" name="Projects" description={`${projects.length} applied AI and machine learning projects spanning model training, evaluation, and deployment.`} /><section className={`${wrap} pb-16`}><ProjectGrid /></section></>
  else if (project) content = <ProjectDetail project={project} />
  else if (path === '/blogs') content = <><PageHeading label="06 / Field notes" name="Articles" description="Editorial samples from the original portfolio. These are undated examples, not published articles." /><section className={`${wrap} pb-16`}><ArticleList /></section><ContactBanner /></>
  else if (article) content = <><PageHeading label={`${article[2]} / Editorial sample`} name={article[1]} /><article className={`${wrap} pb-16`}><figure className="max-w-4xl"><div className="aspect-[5/3]"><EditorialPhoto photo={articleCovers[article[0]]} sizes="(max-width: 767px) 90vw, 850px" eager /></div><figcaption className="mt-2 text-sm text-muted">Editorial photograph</figcaption></figure><p className="my-7 max-w-3xl border-y border-line py-6 text-xl leading-relaxed">{article[3]}</p><Button href="/blogs" variant="outline" icon="back">All notes</Button></article></>
  else if (path === '/contact') content = <Contact />
  else content = <><PageHeading label="404" name="Page not found" /><div className={`${wrap} pb-16`}><Button href="/" icon="back">Back to home</Button></div></>

  return <CatalogContext.Provider value={catalog}><PortfolioHeader path={path} profile={catalog.content.settings} /><main id="main" tabIndex={-1}>{content}</main><Footer /><PortfolioMotion path={path} /></CatalogContext.Provider>
}
