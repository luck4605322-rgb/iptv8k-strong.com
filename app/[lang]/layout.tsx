import Script from "next/script"
import { Analytics } from "@vercel/analytics/next"
import type { Metadata, Viewport } from "next"
import { Oswald, Inter } from "next/font/google"
import { notFound } from "next/navigation"
import { siteConfig, absoluteUrl } from "@/lib/seo"
import { AnimatedBackground } from "@/components/animated-background"
import { FloatingContact } from "@/components/floating-contact"
import {
  locales,
  defaultLocale,
  isLocale,
  getDictionary,
  ogLocaleMap,
  buildLanguageAlternates,
  type Locale,
} from "@/lib/i18n"
import "../globals.css"
import "flag-icons/css/flag-icons.min.css"

const oswald = Oswald({ subsets: ["latin"], variable: "--font-oswald" })
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params
  const locale: Locale = isLocale(lang) ? lang : defaultLocale
  const dict = getDictionary(locale)
  // Absolute canonical (hreflang and canonical must be fully qualified URLs).
  const canonical = absoluteUrl(`/${locale}`)

  // Absolute hreflang map: /en, /de … plus x-default → default locale.
  const languageAlternates = Object.fromEntries(
    Object.entries(buildLanguageAlternates()).map(([code, path]) => [code, absoluteUrl(path)]),
  )

  return {
    metadataBase: new URL(siteConfig.siteUrl),
    title: {
      default: dict.meta.title,
      template: `%s | ${siteConfig.name}`,
    },
    description: dict.meta.description,
    keywords: [...siteConfig.keywords],
    applicationName: siteConfig.name,
    generator: "v0.app",
    authors: [{ name: siteConfig.legalName, url: siteConfig.siteUrl }],
    creator: siteConfig.legalName,
    publisher: siteConfig.legalName,
    category: "entertainment",
    referrer: "origin-when-cross-origin",
    formatDetection: { telephone: false, address: false, email: false },
    alternates: {
      canonical,
      languages: languageAlternates,
    },
    openGraph: {
      type: "website",
      locale: ogLocaleMap[locale],
      alternateLocale: locales.filter((l) => l !== locale).map((l) => ogLocaleMap[l]),
      url: canonical,
      siteName: siteConfig.name,
      title: dict.meta.title,
      description: dict.meta.description,
      images: [
        {
          url: siteConfig.ogImage,
          width: 1200,
          height: 630,
          alt: `${siteConfig.name} — Premium European IPTV subscription and reseller panel`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: siteConfig.twitter,
      creator: siteConfig.twitter,
      title: dict.meta.title,
      description: dict.meta.description,
      images: [siteConfig.ogImage],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    icons: {
      icon: [{ url: "/favicon.png", type: "image/png" }],
      apple: "/favicon.png",
    },
    // Replace with your real verification token from Google Search Console.
    verification: {
      google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    },
  }
}

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#171410" },
    { media: "(prefers-color-scheme: dark)", color: "#171410" },
  ],
}

export default async function LangLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode
  params: Promise<{ lang: string }>
}>) {
  const { lang } = await params
  if (!isLocale(lang)) {
    notFound()
  }

  return (
    <html lang={lang} className={`dark bg-background ${oswald.variable} ${inter.variable}`}>
      <body className="antialiased font-sans">
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-3LKDR7BM8K"
          strategy="afterInteractive"
        />
        <Script id="ga4-init" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());gtag('config', 'G-3LKDR7BM8K');`}
        </Script>
        <AnimatedBackground />
        {children}
        <FloatingContact />
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  )
}
