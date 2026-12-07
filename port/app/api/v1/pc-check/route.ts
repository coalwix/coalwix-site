// CoaLwiX: added for the vi-port Discord bot. The "Can my PC run GTA VI?" checker, as data.
// The answer comes from the page's own assess(). The sentences follow components/pc-check/checker.tsx,
// which runs in the browser and can't be imported here: when upstream changes its wording, copy it.
import type { NextRequest } from "next/server"
import { GPUS as BOARD_GPUS, type Gpu as BoardGpu, gpusOf } from "@/lib/gpu"
import {
  assess,
  CPUS,
  GPUS,
  type Input,
  MAC_MEMORY,
  MACS,
  type Part,
  PS5_GPU,
  PS5_TFLOPS,
  RAM_SIZES,
  type Result,
  type Status,
  type Storage,
  TIERS,
  type Tier,
  type Warning,
} from "@/lib/pc-check"
import { getTracker } from "@/lib/tracker"

const STORAGE: { key: Storage; label: string }[] = [
  { key: "nvme", label: "NVMe SSD" },
  { key: "sata", label: "SATA SSD" },
  { key: "hdd", label: "Hard drive" },
]

const json = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    // Each set of parts is its own address, so the CDN keeps each answer.
    headers: { "cache-control": "public, s-maxage=300, stale-while-revalidate=3600" },
  })

/** The checker page's query: gpu, cpu, ram, or mac, mem; and disk. */
function inputOf(q: URLSearchParams): Input | null {
  const pick = <T extends number>(key: string, allowed: readonly T[], fallback: T) =>
    allowed.find((n) => n === Number(q.get(key))) ?? fallback
  const storage = STORAGE.find((s) => s.key === q.get("disk"))?.key ?? "nvme"
  if (q.has("mac")) {
    const chip = MACS.find((m) => m.id === q.get("mac"))
    return chip ? { kind: "mac", chip, memory: pick("mem", MAC_MEMORY, 16), storage } : null
  }
  const gpu = GPUS.find((g) => g.id === q.get("gpu"))
  const cpu = CPUS.find((c) => c.id === q.get("cpu"))
  return gpu && cpu ? { kind: "pc", gpu, cpu, ram: pick("ram", RAM_SIZES, 16), storage } : null
}

function toQuery(input: Input) {
  const q = new URLSearchParams()
  if (input.kind === "pc") {
    q.set("gpu", input.gpu.id)
    q.set("cpu", input.cpu.id)
    if (input.ram !== 16) q.set("ram", String(input.ram))
  } else {
    q.set("mac", input.chip.id)
    if (input.memory !== 16) q.set("mem", String(input.memory))
  }
  if (input.storage !== "nvme") q.set("disk", input.storage)
  return q.toString()
}

/* ---------- The checker's sentences ---------- */

const PART_NAME: Record<Part, string> = { gpu: "graphics card", cpu: "processor", memory: "memory" }
const partName = (part: Part, kind: Input["kind"]) =>
  kind === "mac" && part === "gpu" ? "GPU" : PART_NAME[part]
const list = (items: string[]) =>
  items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`
const goal = (tier: Tier) => (tier.id === "beyond" ? "going past 30 fps (our estimate)" : tier.name)
const percent = (share: number) => `${Math.round(share * 100)}%`

function headline(input: Input, result: Result) {
  const onPaper = input.kind === "mac" ? "On paper, " : ""
  if (result.warnings.includes("no-rt")) return "Probably not"
  if (!result.reached) return `${onPaper}below an Xbox Series S`
  if (result.reached.id === "beyond") return `${onPaper}past a PS5 Pro`
  return `${onPaper}like ${result.reached.name}`
}

function summary(result: Result) {
  const { reached } = result
  if (result.warnings.includes("no-rt")) {
    return `Your card has no ray tracing hardware, and every console version lights the city with ray tracing. A PC version will very likely need a card that has it.${reached ? ` On speed alone it is like ${reached.name}.` : ""}`
  }
  if (!reached) return null
  return reached.id === "beyond"
    ? "About twice a PS5 in both graphics and processor. That is roughly what going past 30 fps would take, if the PC version allows it."
    : `The ${reached.versions} version: ${reached.renders}, shown at ${reached.shown}. ${reached.fps}.`
}

function limitText(input: Input, result: Result) {
  const { reached, near, limit } = result
  const next = TIERS[reached ? TIERS.indexOf(reached) + 1 : 0]
  if (!limit || !next || result.warnings.includes("no-rt")) return null
  return near
    ? `Close to ${goal(next)}: your ${partName(limit, input.kind)} is what is short.`
    : `Your ${partName(limit, input.kind)} is what keeps it from ${goal(next)}.`
}

function statusText(status: Status, parts: Record<Part, Status>, kind: Input["kind"]) {
  if (status === "yes") return "Matches"
  const short = (Object.keys(parts) as Part[]).filter((p) => parts[p] !== "yes")
  const names = list(short.map((p) => partName(p, kind)))
  return status === "close" ? `Close, ${names} a little short` : `Short on ${names}`
}

function warningText(w: Warning, input: Input, result: Result): string {
  switch (w) {
    case "vram-tight":
      return input.kind === "pc"
        ? `${input.gpu.vram} GB of graphics memory is enough for this step, but tight. The consoles share 16 GB between the game and its graphics, so expect to turn textures down.`
        : ""
    case "ram-low":
      return input.kind === "pc"
        ? "8 GB of memory is less than any console has. Plan on 16 GB at least; many recent open-world PC games ask for 32."
        : "8 GB of unified memory is less than any console has."
    case "hdd":
      return "A hard drive won’t do. Every console streams the city from a fast SSD, and the console versions take 212 to 225 GB."
    case "sata":
      return "A SATA SSD will probably do, though it is slower than the consoles’ NVMe drives."
    case "mac":
      return "There is no Mac version, and no PC version yet to run through a translation layer. These are the chip’s graphics on paper; through a translation layer, expect noticeably less."
    case "estimate":
      return "One of your parts has no benchmark in our sources, so its figure is estimated from its closest relatives."
    case "tflops-overstate":
      return input.kind === "pc"
        ? `On paper this card has ${input.gpu.tflops} TFLOPS, ${(input.gpu.tflops / PS5_TFLOPS).toFixed(1)}× a PS5’s ${PS5_TFLOPS}. In games it is ${percent(result.gpuShare)} of a PS5: TFLOPS don’t compare across generations.`
        : ""
    default:
      return ""
  }
}

/* ---------- The route ---------- */

const byBrand = <T extends { id: string; name: string; brand: string }>(all: T[]) =>
  [...new Set(all.map((x) => x.brand))].map((brand) => ({
    brand,
    items: all.filter((x) => x.brand === brand).map(({ id, name }) => ({ id, name })),
  }))

/** Live fan builds that have run on a brand, as the page counts them. */
async function buildsOn(brand: BoardGpu) {
  const tracker = await getTracker()
  return tracker.efforts.filter((e) => !e.nuked && gpusOf(e.gpu).includes(brand)).length
}

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams
  if (![...q.keys()].length) {
    return json({
      gpus: byBrand(GPUS),
      cpus: byBrand(CPUS),
      macs: MACS.map(({ id, name }) => ({ id, name })),
      ram: RAM_SIZES,
      macMemory: MAC_MEMORY,
      storage: STORAGE,
    })
  }

  const input = inputOf(q)
  if (!input) return json({ error: "Choose a graphics card and a processor, or a Mac chip." }, 400)
  const result = assess(input)
  const noRt = result.warnings.includes("no-rt")
  const brand: BoardGpu = input.kind === "mac" ? "Mac" : input.gpu.brand
  const builds = BOARD_GPUS.includes(brand) ? await buildsOn(brand) : 0

  return json({
    query: toQuery(input),
    kind: input.kind,
    question: noRt ? "Can it run GTA VI?" : "Closest console version",
    headline: headline(input, result),
    summary: summary(result),
    limit: limitText(input, result),
    graphics: {
      detail:
        input.kind === "pc"
          ? input.gpu.name.endsWith("GB")
            ? input.gpu.name
            : `${input.gpu.name}, ${input.gpu.vram} GB`
          : `${input.chip.gpuCores}-core GPU, ${input.chip.tflops} TFLOPS on paper`,
      share: result.gpuShare,
      unit: "of a PS5",
      max: 2.5,
      marks: [
        { label: "Series S", at: TIERS[0].gpu / PS5_GPU },
        { label: "PS5", at: 1 },
        { label: "Pro", at: TIERS[2].gpu / PS5_GPU },
        { label: "2×", at: 2 },
      ],
    },
    processor:
      result.cpuShare !== null && input.kind === "pc"
        ? { detail: input.cpu.name, share: result.cpuShare, unit: "of a console", max: 2 }
        : {
            note: "Every M3 or newer is ahead of the consoles’ processor in benchmarks. The graphics and the missing Mac version are what decide.",
          },
    tiers: result.tiers.map(({ tier, status, parts }) => ({
      id: tier.id,
      versions: tier.versions,
      status,
      statusText: statusText(status, parts, input.kind),
      detail:
        tier.id === "beyond"
          ? tier.fps
          : `${tier.renders} shown at ${tier.shown.split(",")[0]}, ${tier.fps.split(",")[0].toLowerCase()}. ${tier.rayTracing}.`,
    })),
    warnings: result.warnings
      .filter((w) => w !== "no-rt")
      .map((w) => warningText(w, input, result))
      .filter(Boolean),
    builds: builds
      ? {
          count: builds,
          brand,
          text:
            brand === "Mac"
              ? `${builds} fan builds on the board have run on a Mac`
              : `${builds} fan builds on the board have run on ${brand} cards`,
          note: "They run far slower than the consoles today.",
        }
      : null,
  })
}
