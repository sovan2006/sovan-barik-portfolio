# Responsive testing

Homepage scroll-width minus viewport-width was **0 px** at all 17 required widths: 320, 360, 375, 390, 414, 480, 640, 768, 820, 1024, 1280, 1366, 1440, 1536, 1920, 2560 and 3840. Gallery: one column through 640; two at 768 and above.

The expanded Make sweep rendered all 22 public pages and the custom 404. Each rendered an H1 and passed all 17 widths in two orientations: portrait height `width + 100` and landscape height `min(width - 40, 650)`. Total: **782/782** measurements with the correct viewport dimensions and no horizontal document overflow. Reproduce with [the browser-console probe](responsive-probe.js), which does not click controls or submit forms.

These are CSS viewports in same-origin frames, not device emulators. They do not prove absence of overlapping elements or clipping within individual containers. Real-device orientation, 50–200% browser zoom and native fullscreen measurements were not completed.
