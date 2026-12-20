import React from "react"
import type { Metadata } from "next"
import Script from "next/script"
import { profile } from "@/portfolio-data"
import { BodyCustomCode, renderHeadCustomCode } from "@/lib/make-custom-code"
import {
  makeSiteSettings,
  sanitizeHtmlAttribute,
} from "@/lib/make-site-settings"
import "./styles.css"

const defaultTitle = `${profile.name} — AI/ML Engineer & Full-Stack AI Developer`
const title = makeSiteSettings.title ?? defaultTitle
const description =
  makeSiteSettings.description ??
  'Portfolio of Sovan Barik, an AI/ML engineer and B.Tech CSE student building RAG, NLP, computer vision, and full-stack AI applications.'
const favicon = makeSiteSettings.icons?.icon ?? "/favicon.svg"
const socialImage = makeSiteSettings.openGraph?.image ?? '/portfolio/social-card.jpg'
const publicSiteURL = process.env.NEXT_PUBLIC_SITE_URL
const indexable = makeSiteSettings.robots?.index === true && publicSiteURL?.startsWith('https://') && process.env.PORTFOLIO_ALLOW_INDEXING === 'true'
const identity = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  jobTitle: profile.role,
  ...(indexable && { url: publicSiteURL }),
  sameAs: profile.socials.map(([, url]) => url),
}).replace(/</g, '\\u003c')
const googleAnalyticsId = sanitizeHtmlAttribute(
  makeSiteSettings.analytics?.googleAnalyticsId,
)

export const metadata: Metadata = {
  metadataBase: new URL(
    publicSiteURL || process.env.FIGMA_PUBLIC_URL || "http://localhost:3000",
  ),
  title: { default: title, template: `%s — ${profile.name}` },
  description,
  robots:
    !indexable
      ? { follow: false, index: false }
      : undefined,
  icons: favicon ? { icon: favicon } : undefined,
  alternates: { canonical: '/' },
  openGraph: {
    title,
    description,
    url: '/',
    siteName: `${profile.name} — Engineering Portfolio`,
    type: 'website',
    images: socialImage ? [socialImage] : undefined,
  },
  twitter: socialImage
    ? {
        card: "summary_large_image",
        title,
        description,
        images: [socialImage],
      }
    : undefined,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const language = sanitizeHtmlAttribute(makeSiteSettings.language) || "en"
  const addBypassLinks = makeSiteSettings.accessibility?.addBypassLinks === true
  const customScripts = makeSiteSettings.customScripts

  return (
    <html lang={language}>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: identity }} />
        {renderHeadCustomCode(customScripts?.headStart, "head-start")}
        {renderHeadCustomCode(customScripts?.headEnd, "head-end")}
      </head>
      <body className="min-h-screen bg-paper text-ink antialiased">
        <BodyCustomCode html={customScripts?.bodyStart} />
        {addBypassLinks && (
          <a className="figma-bypass-link" href="#root">
            Skip to content
          </a>
        )}
        <div id="root" tabIndex={-1}>
          {children}
        </div>
        {googleAnalyticsId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${googleAnalyticsId}`}
              strategy="afterInteractive"
            />
            <Script id="figma-google-analytics" strategy="afterInteractive">
              {`
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', ${JSON.stringify(googleAnalyticsId)});
`}
            </Script>
          </>
        )}
        <BodyCustomCode html={customScripts?.bodyEnd} />
      </body>
    </html>
  )
}
