// @ts-check
import { createReadStream, existsSync, statSync } from "node:fs"
import { extname, join, normalize } from "node:path"
import { fileURLToPath } from "node:url"
import sitemap from "@astrojs/sitemap"
import { defineConfig } from "astro/config"

const site = process.env.SITE_URL ?? "https://coalwix-site.vercel.app"
const mediaDir = fileURLToPath(new URL("../media/", import.meta.url))
const types = { ".mp4": "video/mp4", ".webm": "video/webm", ".webp": "image/webp", ".avif": "image/avif", ".jpg": "image/jpeg", ".png": "image/png" }

/** In dev only, serves repo/media at /media so videos work before GitHub Pages hosts them. */
const devMedia = {
  name: "dev-media",
  apply: /** @type {const} */ ("serve"),
  /** @param {import("vite").ViteDevServer} server */
  configureServer(server) {
    server.middlewares.use("/media", (req, res, next) => {
      const file = normalize(join(mediaDir, decodeURIComponent((req.url ?? "/").split("?")[0])))
      if (!file.startsWith(normalize(mediaDir)) || !existsSync(file) || !statSync(file).isFile()) return next()
      const size = statSync(file).size
      const type = types[/** @type {keyof typeof types} */ (extname(file))] ?? "application/octet-stream"
      const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range ?? "")
      if (range) {
        const start = Number(range[1] || 0)
        const end = range[2] ? Number(range[2]) : size - 1
        res.writeHead(206, { "Content-Type": type, "Content-Range": `bytes ${start}-${end}/${size}`, "Accept-Ranges": "bytes", "Content-Length": end - start + 1 })
        createReadStream(file, { start, end }).pipe(res)
      } else {
        res.writeHead(200, { "Content-Type": type, "Content-Length": size, "Accept-Ranges": "bytes" })
        createReadStream(file).pipe(res)
      }
    })
  },
}

export default defineConfig({
  site,
  output: "static",
  trailingSlash: "always",
  integrations: [sitemap({ filter: (page) => !page.includes("/discord/") })],
  vite: { plugins: [devMedia] },
})
