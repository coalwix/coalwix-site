// CoaLwiX: the main site's header bar and footer, as React. Same markup and look as
// site/src/components/Header.astro and Footer.astro, so the port page reads as one site with the rest.
// Links to the main site are plain <a>s: they leave this app's base path.
import { at } from "@/lib/base"
import { FOOTAGE } from "@/lib/footage"
import { FEED } from "@/lib/seo"
import { SOURCE } from "@/lib/site"
import "./chrome.css"

const DISCORD = "https://discord.gg/J6jWpru9nS"
const NAV = [
  { href: "/coalwix-pack/", label: "CoaLwiX Pack" },
  { href: "/stand-menu-reborn/", label: "Stand-Reborn" },
  { href: "/gta-vi-pc-port-news/", label: "GTA VI PC port", current: true },
]

export function CoalwixBar() {
  return (
    <div className="clx-bar">
      <div className="clx-bar-inner">
        <a className="clx-home" href="/" aria-label="CoaLwiX home">
          {/* biome-ignore lint/performance/noImgElement: a small static mark */}
          <img src={at("/coalwix-title.webp")} alt="" width={96} height={65} />
        </a>
        <nav aria-label="CoaLwiX" className="clx-nav">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} aria-current={n.current ? "page" : undefined}>
              {n.label}
            </a>
          ))}
          <a className="clx-discord" href={DISCORD} target="_blank" rel="noopener">
            Join the Discord
          </a>
        </nav>
      </div>
    </div>
  )
}

export function CoalwixFooter() {
  const year = new Date().getFullYear()
  return (
    <footer className="clx-footer">
      <div className="clx-road" aria-hidden="true">
        <div className="clx-grid" />
      </div>
      <div className="clx-footer-inner">
        <p className="clx-line">Everything here is free. No sales, no ads: just the CoaLwiX community.</p>
        <nav aria-label="Footer">
          <a href="/coalwix-pack/">CoaLwiX Pack</a>
          <a href="/stand-menu-reborn/">Stand-Reborn</a>
          <a href={DISCORD} target="_blank" rel="noopener">
            Discord
          </a>
          <a href={at(FEED)}>RSS feed</a>
        </nav>
        <p>
          Nothing here hosts or links to game files, keys or executables. Anything offering a GTA VI PC
          download is a scam.
        </p>
        <p>
          Tracker by{" "}
          <a href="https://github.com/dazacode/portwatch-vi" target="_blank" rel="noopener">
            VIPortLive
          </a>
          , built on{" "}
          <a href={SOURCE.url} target="_blank" rel="noopener">
            {SOURCE.name}
          </a>
          . Miami footage by{" "}
          <a href={FOOTAGE.source} target="_blank" rel="noopener">
            {FOOTAGE.author}
          </a>
          ,{" "}
          <a href={FOOTAGE.licenseUrl} target="_blank" rel="noopener">
            {FOOTAGE.license}
          </a>
          .
        </p>
        <p>
          © {year} CoaLwiX. Unofficial, and not affiliated with Rockstar Games, Take-Two or Microsoft.
        </p>
      </div>
    </footer>
  )
}
