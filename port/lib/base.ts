/** CoaLwiX: the app is served under this path of the CoaLwiX site (next.config.ts basePath). */
export const BASE = "/gta-vi-pc-port-news"
/** A root path of this app, with the base path in front, for raw URLs Next doesn't prefix itself. */
export const at = (path: string) => `${BASE}${path}`
/** The backdrop clips are served from GitHub Pages with the rest of CoaLwiX's media, not from Vercel. */
export const VIDEO_BASE =
  process.env.NEXT_PUBLIC_VIDEO_BASE ?? "https://coalwix.github.io/coalwix-site/media/port-video"
