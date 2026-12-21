# Live project previews

The four featured Netlify homepages returned HTTP 200 with no `X-Frame-Options`
or CSP `frame-ancestors` directive on the inspected responses. This applies to
their entry URLs, not every route, redirect, authentication provider, or API.
The portfolio doesn't proxy these sites, send inference requests, or access
their DOM or credentials. Embedded pages may make their own normal requests
and may behave differently when third-party storage is restricted.

If a site you own adds anti-framing rules, configure its **HTTP response
headers** on only the routes you want embedded. Preserve its other CSP
directives and add the exact published portfolio origin to `frame-ancestors`.
For a Netlify SPA, for example, merge this into the site's `_headers`
configuration so the SPA HTML and its actual frontend routes get the policy:

```text
/*
  Content-Security-Policy: frame-ancestors 'self' https://portfolio.example.com
```

Replace the example with the exact HTTPS origin and remove a conflicting
`X-Frame-Options: DENY` or `SAMEORIGIN` on those same routes. Don't use `*`,
an iframe proxy, or a `<meta>` CSP tag for `frame-ancestors`. If embedded in a
nested preview, **every** ancestor has to be allowed; retain the capture if
you don't want to permit an ancestor. If a portfolio CSP is added later, its
`frame-src` must permit the four exact demo origins.

Recheck the final HTML GET response (follow redirects), then test inside the
actual portfolio origin in a browser. If the deployment blocks framing, set
`preview.embedding` to `blocked` on the relevant project in
`src/portfolio-data.ts`. Keep its authentic capture and launch link. The
portfolio handles parent-side CSP signals, load errors and timeouts. Browsers
can fire a `load` event even for a refused cross-origin frame and don't expose
the child's document for inspection. In that case use the toolbar’s external
link or the captured interface in the case study. To retry, use toolbar refresh.
Escape works while focus is in the portfolio's preview controls. A key pressed
inside a cross-origin website may not reach the portfolio; tab back to its
controls and use **Exit interaction** or **Close fullscreen**.

Only allowlist distinct, trusted origins: `allow-same-origin` preserves each
app's own origin for its JS/API requests. The sandbox omits popups and top-level
navigation. Apps that need those features (for example, external OAuth) should
be opened in a new tab.
