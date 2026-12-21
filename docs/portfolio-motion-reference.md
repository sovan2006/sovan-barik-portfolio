# Editorial motion reference

The earlier Michael walkthrough was reviewed from the local Git LFS media
outside the workspace. The source runs 1:45.87; it is not part of the website.

| Time | Observed treatment | Portfolio application |
| --- | --- | --- |
| 0:00–0:07 | Orange opening, portrait and type arriving in layers, dark full-screen menu with sequenced rows | Crop-based portrait reveal, editorial title and phased navigation; native dialog and no copied identity. |
| 0:07–0:20 | Open white space, changing heading emphasis, visual-first staggered gallery and compact captions | Four software windows above short labels, alternating offsets, a single gallery CTA and a restrained window reveal. |
| 0:20–0:37 | Contrast between editorial text, dark blocks, imagery, forms and oversized footer | Restrained contrast, preserved forms, no sample prices or testimonial claims. |
| 0:37–1:12 | About page typography, photo strips, light/dark section rhythm, progressive cards, expandable FAQ | Existing licensed photographs, mask reveals and selective parallax, skills and FAQ discoverable without motion. |
| 1:12–1:45.87 | Menu re-entry on a secondary page, orange hover emphasis, image-led services and articles, understated form and footer transitions | Existing accessible navigation and forms, directional hover details, and case study entry motion without intercepting route or iframe history. |

GSAP/ScrollTrigger handle selective scroll effects. The project shell and
headings animate on entry without moving a live iframe to another route.
Native Next.js links and history behavior are preserved. No gesture is
required to reveal content; reduced-motion users receive the stable layout.
