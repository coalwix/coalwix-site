/** Where the list of projects and what they claim comes from. The score and the ranking are ours. */
export const SOURCE = {
  name: "PortWatch VI",
  repo: "4lwayz/portwatch-vi",
  url: "https://github.com/4lwayz/portwatch-vi",
  site: "https://portwatch-vi.xyz/",
}

/** One page that answers the question, on a domain of its own. Served by /pc-answer. */
export const ANSWER = {
  name: "Is GTA 6 on PC?",
  // CoaLwiX: served under our own address, not their separate domain
  host: "coalwix.vercel.app",
  url: "https://coalwix.vercel.app/gta-vi-pc-port-news/pc-answer",
}

/** Google Tag Manager, which loads Google Analytics. Only in production, so our own testing isn't counted. */
const GTM = "" // CoaLwiX: their Google Tag Manager ID removed
/** The EEA, the United Kingdom and Switzerland: no cookies there without being asked. */
const ASK_FIRST =
  "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH".split(
    " "
  )
const DENIED = {
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
  analytics_storage: "denied",
  region: ASK_FIRST,
}
// One script, because the consent has to be set before Google's own script runs.
export const googleTag = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('consent','default',${JSON.stringify(DENIED)});gtag('js',new Date());(function(d,s){s=d.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id=${GTM}';d.head.appendChild(s)})(document)`
// CoaLwiX: no analytics.
export const GOOGLE_TAG: string | null = null

// CoaLwiX: the app lives at /gta-vi-pc-port-news on the CoaLwiX site.
export const SITE = {
  name: "CoaLwiX",
  description:
    "Live streams, progress and news from the community projects trying to run GTA VI on PC.",
  // Without a slash at the end, so paths can be added to it.
  url: `${(process.env.NEXT_PUBLIC_SITE_URL || "https://coalwix.vercel.app").replace(/\/+$/, "")}/gta-vi-pc-port-news`,
  /** Where the tracker's data comes from: VIPortLive's repo. */
  repo: "dazacode/portwatch-vi",
}
