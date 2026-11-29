/** Site-wide names and links. Everything a page links to lives here, so a changed link is changed once. */

export const SITE_NAME = "CoaLwiX"

/** Large videos and their posters are served from GitHub Pages, not Vercel. In dev, from repo/media. */
export const MEDIA_BASE = import.meta.env.DEV
  ? "/media"
  : (import.meta.env.PUBLIC_MEDIA_BASE ?? "https://coalwix.github.io/coalwix-site/media")

export const media = (path: string) => `${MEDIA_BASE}/${path}`

export const LINKS = {
  discord: "https://discord.gg/J6jWpru9nS",
  youtube: "https://www.youtube.com/@CoaLwiX",
  github: "https://github.com/coalwix",
  packRepo: "https://github.com/coalwix/CoaLwiX-Pack",
  rebornRepo: "https://github.com/coalwix/stand-menu-reborn",
  standSite: "https://stand.sh/",
  standSource: "https://github.com/calamity-inc/Stand-OSS",
} as const

export const NAV = [
  { href: "/coalwix-pack/", label: "CoaLwiX Pack" },
  { href: "/stand-menu-reborn/", label: "Stand-Reborn" },
  { href: "/gta-vi-pc-port-news/", label: "GTA VI PC port" },
] as const
