/* Run on an authorized portfolio preview. Results measure document overflow, not visual overlap. */
async function measurePortfolioResponsive(routes) {
  const widths = [320, 360, 375, 390, 414, 480, 640, 768, 820, 1024, 1280, 1366, 1440, 1536, 1920, 2560, 3840]
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
  return Promise.all(routes.map(async route => {
    const destination = new URL(route, location.origin)
    if (destination.origin !== location.origin) throw new Error('Use same-origin routes only.')
    const frame = document.createElement('iframe')
    frame.src = destination.href
    frame.style.cssText = 'position:fixed;top:0;left:0;width:320px;height:780px;pointer-events:none'
    document.body.append(frame)
    try {
      let heading
      for (let i = 0; i < 60 && !heading; i++) {
        heading = frame.contentDocument?.querySelector('h1')
        if (!heading) await wait(100)
      }
      if (!heading) return { route, measured: 0, error: 'Missing rendered H1' }
      const doc = frame.contentDocument
      const win = frame.contentWindow
      await Promise.race([doc.fonts.ready, wait(1500)])
      await wait(250)
      const failures = []
      for (const width of widths) for (const height of [width + 100, Math.min(width - 40, 650)]) {
        frame.style.width = `${width}px`
        frame.style.height = `${height}px`
        const overflow = doc.documentElement.scrollWidth - win.innerWidth
        if (win.innerWidth !== width || win.innerHeight !== height || overflow > 0) {
          failures.push({ width, height, measuredWidth: win.innerWidth, measuredHeight: win.innerHeight, overflow })
        }
      }
      return { route, measured: widths.length * 2, failures }
    } finally {
      frame.remove()
    }
  }))
}
