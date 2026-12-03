import { absoluteUrl } from "@/lib/seo"
import { locales } from "@/lib/i18n"

// 静态导出 (output: export) 要求路由声明为静态生成。
export const dynamic = "force-static"

// Hero showcase video (public/hero-showcase.mp4) is embedded on every locale's
// home page (components/hero.tsx). Keep in sync with the VideoObject in
// components/structured-data.tsx.
const VIDEO = {
  thumbnailUrl: absoluteUrl("/hero-tv.png"),
  title: "Strong 8K IPTV smart TV showcase",
  description:
    "Strong 8K IPTV interface playing live sports on an ultra-thin smart TV in 4K/8K Ultra HD.",
  contentUrl: absoluteUrl("/hero-showcase.mp4"),
}

function esc(s: string): string {
  return s
    .split("&")
    .join("&amp;")
    .split("<")
    .join("&lt;")
    .split(">")
    .join("&gt;")
    .split('"')
    .join("&quot;")
}

export function GET() {
  // Matches app/sitemap.ts: language-detecting root + one page per locale.
  const pages = [absoluteUrl("/"), ...locales.map((lang) => absoluteUrl(`/${lang}`))]

  const entries = pages
    .map(
      (url) => `  <url>
    <loc>${url}</loc>
    <video:video>
      <video:thumbnail_loc>${VIDEO.thumbnailUrl}</video:thumbnail_loc>
      <video:title>${esc(VIDEO.title)}</video:title>
      <video:description>${esc(VIDEO.description)}</video:description>
      <video:content_loc>${VIDEO.contentUrl}</video:content_loc>
    </video:video>
  </url>`
    )
    .join("\n")

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${entries}
</urlset>
`

  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  })
}