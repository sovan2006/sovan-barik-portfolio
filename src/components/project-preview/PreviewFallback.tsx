import Image from 'next/image'
import { ExternalLink, ImageOff } from 'lucide-react'
import { useState } from 'react'
import type { Project } from '@/portfolio-data'

const captureSizes = '(min-width: 768px) 45vw, 95vw'

export function PreviewFallback({
  name, url, photo, reason,
}: {
  name: string
  url: string
  photo: Project['photo']
  reason?: string
}) {
  const [failed, setFailed] = useState(false)

  return <>
    {failed
      ? <div className="absolute inset-0 grid place-items-center bg-[#f5ede3] p-4 text-sm text-muted"><span className="inline-flex items-center gap-2"><ImageOff className="size-4" aria-hidden="true" /> Screenshot unavailable</span></div>
      : <picture className="absolute inset-0">
          <source type="image/webp" srcSet={photo.srcSet} sizes={captureSizes} />
          <Image src={photo.src} alt={`Captured website: ${photo.alt}`} fill sizes={captureSizes} className="object-contain" onError={() => setFailed(true)} />
        </picture>}
    {reason && <div className="absolute inset-0 grid place-items-center overflow-auto bg-[#1d100c]/40 p-2">
      <div className="max-w-sm rounded-xl border border-[#e7d9cd] bg-[#fffaf3] p-3 text-center text-ink shadow-lg" role="status">
        <p className="text-sm font-semibold">{reason}</p>
        <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`Launch ${name} live website (opens in new tab)`} className="mt-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-rust px-3 text-sm font-bold text-white hover:bg-[#84240e]">
          Launch live website <ExternalLink aria-hidden="true" className="size-4" />
        </a>
      </div>
    </div>}
  </>
}
