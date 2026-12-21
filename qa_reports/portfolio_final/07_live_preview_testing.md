# Live preview testing

All four configured Netlify entry URLs returned HTTP 200 without redirects on a normal public GET. All four iframe wrappers showed a load signal across the final preview checks; SupportSense was not ready in the first sample window but showed the signal on follow-up. Synthetic toggle removed the portfolio's inert state, fullscreen retained the same iframe DOM node, dismiss exited modal, refresh created a replacement frame, and a synthetic iframe error displayed the screenshot/launch fallback.

**Limitation:** iframe load and external HTTP status do not establish cross-origin content or a working inference service. The snapshot tool did not capture nested frame pixels. Actual remote interactions, coordinates, offline/throttled browsing, third-party storage restrictions, and authenticated backend requests were not verified. No inference was triggered.
