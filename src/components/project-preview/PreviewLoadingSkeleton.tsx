import { LoaderCircle } from 'lucide-react'

export function PreviewLoadingSkeleton({ name }: { name: string }) {
  return <div role="status" className="absolute inset-0 grid place-items-center bg-[#f8f2e9]/60 p-3">
    <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-[#e7d9cd]"><span className="block h-full w-1/3 rounded-r bg-rust/80 motion-safe:animate-pulse" /></div>
    <div className="flex items-center gap-2 rounded-full border border-[#e7d9cd] bg-[#fffaf3] px-3 py-2 text-sm font-semibold text-ink shadow-sm">
      <LoaderCircle aria-hidden="true" className="size-4 text-rust motion-safe:animate-spin" />
      Loading {name}…
    </div>
  </div>
}
