// CoaLwiX: added for the vi-port Discord bot. What the home and standings pages show, as data.
import { getDigest, getSummary, toStories } from "@/lib/digest"
import { ROAD } from "@/lib/ladder"
import { getProjects, type Project, reporters } from "@/lib/standings"
import {
  getActivity,
  getAnswer,
  getChanges,
  getDrop,
  getEvidence,
  getMilestones,
  getNews,
  getRecords,
  getStandings,
  getTracker,
} from "@/lib/tracker"

export const dynamic = "force-static"
// The same as the standings page.
export const revalidate = 300

const project = (p: Project, rankWithPrivate: number | null) => ({
  id: p.id,
  name: p.name,
  rank: p.rank,
  rankWithPrivate,
  status: p.status,
  reason: p.reason,
  pick: p.pick,
  isPrivate: p.isPrivate,
  publicLater: p.publicLater,
  stage: p.stage,
  claimedStage: p.claimedStage,
  rating: p.rating,
  score: p.score,
  verified: p.verified,
  verifiedStage: p.verifiedStage,
  sourceScore: p.sourceScore,
  steps: p.steps,
  fps: p.fps,
  stars: p.stars,
  commits7d: p.commits7d,
  gpus: p.gpus,
  reporters: reporters(p.checks),
  url: p.url,
  repo: p.repo,
  nuked: p.nuked,
  summary: p.summary,
  findings: p.findings.slice(0, 3),
  parts: p.parts.map(({ label, counted, max }) => ({
    label,
    counted: Math.round(counted * 10) / 10,
    max,
  })),
  origin: p.origin,
  lastCode: p.lastCode,
})

export async function GET() {
  const [tracker, records, evidence, activity, milestones, feed, digest] = await Promise.all([
    getTracker(),
    getRecords(),
    getEvidence(),
    getActivity(),
    getMilestones(),
    getNews(),
    getDigest(),
  ])
  const standings = getStandings(tracker, evidence)
  const sources = { tracker: records, activity, milestones, evidence }
  const everyone = new Map(
    getProjects(standings, sources, { withPrivate: true }).map((p) => [p.id, p.rank])
  )
  const summary = getSummary(digest, feed, tracker)
  return Response.json({
    version: 1,
    at: new Date().toISOString(),
    updated: tracker.scout.lastRun,
    answer: getAnswer(tracker),
    drop: getDrop(tracker),
    road: ROAD,
    projects: getProjects(standings, sources).map((p) => project(p, everyone.get(p.id) ?? null)),
    summary: summary && {
      at: summary.at,
      points: summary.points.map(({ text, href, external }) => ({ text, href, external })),
    },
    changes: getChanges(tracker, 10),
    stories: toStories(feed, digest)
      .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
      .slice(0, 30)
      .map(({ title, url, outlet, date, topic, summary }) => ({
        title,
        url,
        outlet,
        date,
        topic,
        summary,
      })),
  })
}
