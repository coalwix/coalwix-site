// CoaLwiX: runs before every build (package.json "prebuild"). The fork's bots sometimes cut a text in
// the middle of an emoji, leaving half of it ("\ud83d") in data/*.json. JSON.parse accepts that, but the
// bundler that imports data/ as the fallback copy refuses it, and the build fails. Drop the halves.
import { readdirSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const dir = fileURLToPath(new URL("../data/", import.meta.url))
const lone = /\\ud[89ab][0-9a-f]{2}(?!\\ud[c-f][0-9a-f]{2})|(?<!\\ud[89ab][0-9a-f]{2})\\ud[c-f][0-9a-f]{2}/gi

for (const name of readdirSync(dir).filter((f) => f.endsWith(".json"))) {
  const file = join(dir, name)
  const text = readFileSync(file, "utf8")
  const clean = text.replace(lone, "")
  if (clean !== text) {
    writeFileSync(file, clean)
    console.log(`[clean-data] ${name}: removed ${text.match(lone).length} broken emoji escape(s)`)
  }
}
