export function parsePortfolioOrigin(value: string | undefined): string | undefined {
  if (!value?.trim()) return
  try {
    const url = new URL(value)
    if (url.protocol === 'https:' && url.href === `${url.origin}/`) return url.origin
  } catch {
    // Preview metadata remains non-indexable when the canonical origin is unset or invalid.
  }
}
