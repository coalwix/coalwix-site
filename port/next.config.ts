import { fileURLToPath } from "node:url"
import type { NextConfig } from "next"
import { BASE } from "./lib/base"

const headers = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  // YouTube's player needs the origin as referrer.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Content-Security-Policy",
    value:
      "frame-src https://player.twitch.tv https://www.youtube-nocookie.com https://player.kick.com; frame-ancestors 'self'; object-src 'none'; base-uri 'self'",
  },
]

const cache = (days: number) => [
  {
    key: "Cache-Control",
    value: `public, max-age=${days * 86400}, stale-while-revalidate=86400`,
  },
]

const nextConfig: NextConfig = {
  // CoaLwiX: served at /gta-vi-pc-port-news on the CoaLwiX site, through a rewrite from the main site.
  basePath: BASE,
  // CoaLwiX: the main site ends every address with a slash; matching it avoids a redirect loop through the rewrite.
  trailingSlash: true,
  // Scribbletune imports fs for writing MIDI files, which the soundtrack never does.
  turbopack: {
    resolveAlias: { fs: { browser: "./lib/music/no-fs.ts" } },
    // CoaLwiX: the repo root, so app/coalwix.css can load the main site's shared/brand.css.
    root: fileURLToPath(new URL("..", import.meta.url)),
  },
  outputFileTracingRoot: fileURLToPath(new URL("..", import.meta.url)),
  redirects: async () => [
    // News, reports and code are one page now. Their old addresses open the matching tab.
    { source: "/intelligence", destination: "/news?show=reports", permanent: true },
    { source: "/activity", destination: "/news?show=code", permanent: true },
  ],
  headers: async () => [
    { source: "/:path*", headers },
    // Data for the pages, not pages.
    { source: "/api/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    { source: "/video/:path*", headers: cache(30) },
    { source: "/icons/:path*", headers: cache(30) },
  ],
}

export default nextConfig
