# Animation testing

The local reference is 1440×810, 30 fps, 105.87 s. The earlier frame-by-frame sampling and motion comparison are documented in [the motion reference](../../docs/portfolio-motion-reference.md). This pass checked the current GSAP/Lenis architecture: per-route match-media setup and cleanup, cancellable reveal animations, focus-in reveal cancellation, and reduced-motion CSS gating. Synthetic menu open and cancel completed. The current portrait and approved motion were not changed.

**Not signed off:** native reduced-motion preference emulation, visual frame pacing, screen reader interaction during transitions, background restoration, and slow/rapid scroll timing were not measured in this run.
