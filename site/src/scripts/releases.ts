/**
 * Finds a repo's latest GitHub release from the visitor's browser, so download links follow new releases
 * without a site update. Answers are kept for an hour, so GitHub's limit (60 requests an hour per visitor)
 * is never reached. Any failure returns null and the page keeps its fallback link.
 */

export interface Asset {
  name: string
  url: string
  tag: string
  size: string
}

interface Release {
  tag_name: string
  assets: { name: string; browser_download_url: string; size: number }[]
}

const HOUR = 3_600_000
const pending = new Map<string, Promise<Release | null>>()

function cached(repo: string): Release | null {
  try {
    const raw = localStorage.getItem(`release:${repo}`)
    if (!raw) return null
    const { at, data } = JSON.parse(raw)
    return Date.now() - at < HOUR ? data : null
  } catch {
    return null
  }
}

function latest(repo: string): Promise<Release | null> {
  const hit = cached(repo)
  if (hit) return Promise.resolve(hit)
  if (!pending.has(repo)) {
    pending.set(
      repo,
      fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
        headers: { Accept: "application/vnd.github+json" },
      })
        .then((r) => (r.ok ? (r.json() as Promise<Release>) : null))
        .then((data) => {
          if (data) {
            try {
              localStorage.setItem(`release:${repo}`, JSON.stringify({ at: Date.now(), data }))
            } catch {}
          }
          return data
        })
        .catch(() => null),
    )
  }
  return pending.get(repo)!
}

const size = (bytes: number) =>
  bytes > 1e9 ? `${(bytes / 1e9).toFixed(1)} GB` : bytes > 1e6 ? `${Math.round(bytes / 1e6)} MB` : `${Math.round(bytes / 1e3)} KB`

/** Every asset of the latest release whose name matches. */
export async function latestAssets(repo: string, match: RegExp): Promise<Asset[]> {
  const release = await latest(repo)
  if (!release) return []
  return release.assets
    .filter((a) => match.test(a.name))
    .map((a) => ({ name: a.name, url: a.browser_download_url, tag: release.tag_name, size: size(a.size) }))
}

export async function latestAsset(repo: string, match: RegExp): Promise<Asset | null> {
  return (await latestAssets(repo, match))[0] ?? null
}
