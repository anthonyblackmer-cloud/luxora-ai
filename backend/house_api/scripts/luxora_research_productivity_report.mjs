#!/usr/bin/env node
/** 7 / 14 / 30 day Luxora research productivity rollup (read-only). */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, "..", "..", "..");
const root = path.join(repo, ".local-luxora-server", "intelligence");

function readJsonl(fp) {
  if (!fs.existsSync(fp)) return [];
  return fs
    .readFileSync(fp, "utf8")
    .split(/\r?\n/)
    .filter(Boolean)
    .map((l) => {
      try {
        return JSON.parse(l);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

function daysAgo(n) {
  return Date.now() - n * 24 * 60 * 60 * 1000;
}

function inWindow(iso, sinceMs) {
  const t = Date.parse(iso || "");
  return Number.isFinite(t) && t >= sinceMs;
}

const snaps = readJsonl(path.join(root, "growth", "snapshots.jsonl"));
const cycles = readJsonl(path.join(root, "cycles.jsonl"));
const concierge = readJsonl(path.join(root, "concierge_reach", "events.jsonl"));

const windows = [
  { label: "7d", since: daysAgo(7) },
  { label: "14d", since: daysAgo(14) },
  { label: "30d", since: daysAgo(30) },
];

const cities = new Set();
for (const s of snaps) {
  if (s.cityId) cities.add(s.cityId);
}

const report = {
  at: new Date().toISOString(),
  intelligenceRoot: root,
  enrolledCitiesSeenInSnapshots: [...cities].sort(),
  windows: {},
};

for (const w of windows) {
  const wSnaps = snaps.filter((s) => inWindow(s.atUtc, w.since));
  const wCycles = cycles.filter((c) => inWindow(c.atUtc || c.endedAtUtc, w.since));
  const citiesInWindow = new Set(wSnaps.map((s) => s.cityId).filter(Boolean));
  let maxDisc = 0;
  let maxItin = 0;
  let newAreas = new Set();
  for (const s of wSnaps) {
    maxDisc = Math.max(maxDisc, Number(s.independentlyDiscoveredKnowledgeN) || 0);
    const c = s.verifiedConciergeImprovements;
    if (c) maxItin = Math.max(maxItin, Number(c.itineraryReadyN) || 0);
    for (const a of s.previouslyUnknownGeographicAreas || []) newAreas.add(a);
  }
  const cycleAdds = wCycles.reduce(
    (acc, c) => {
      acc.discoveriesN += Number(c.discoveriesN) || 0;
      acc.researchQuestionEnqueuedN += Number(c.researchQuestionEnqueuedN) || 0;
      acc.autonomousQuestionsN += Number(c.autonomousQuestionsN) || 0;
      const upserted = c.openIntel?.upsertedN;
      if (typeof upserted === "number") acc.openIntelUpsertedN += upserted;
      const maint = c.maintenance?.detectedChangesN;
      if (typeof maint === "number") acc.maintenanceChangesN += maint;
      return acc;
    },
    {
      discoveriesN: 0,
      researchQuestionEnqueuedN: 0,
      autonomousQuestionsN: 0,
      openIntelUpsertedN: 0,
      maintenanceChangesN: 0,
    },
  );
  const discByCity = {};
  for (const s of wSnaps) {
    const cid = s.cityId;
    if (!cid) continue;
    const n = Number(s.independentlyDiscoveredKnowledgeN) || 0;
    discByCity[cid] = Math.max(discByCity[cid] ?? 0, n);
  }
  const conciergeHits = concierge.filter((e) => inWindow(e.atUtc, w.since)).length;
  report.windows[w.label] = {
    growthSnapshots: wSnaps.length,
    researchCycles: wCycles.length,
    citiesTouched: [...citiesInWindow].sort(),
    maxIndependentlyDiscoveredKnowledgeN: maxDisc,
    maxItineraryReadyN: maxItin,
    newGeographicAreasMentioned: [...newAreas].slice(0, 20),
    cycleTotals: cycleAdds,
    peakIndependentlyDiscoveredByCity: discByCity,
    conciergeReachEvents: conciergeHits,
    stagnationSignal:
      wSnaps.length > 200 &&
      cycleAdds.discoveriesN === 0 &&
      cycleAdds.openIntelUpsertedN === 0 &&
      newAreas.size === 0
        ? "high_cycle_churn_low_net_discovery"
        : null,
  };
}

const latest = snaps[snaps.length - 1];
report.latestSnapshot = latest
  ? {
      atUtc: latest.atUtc,
      cityId: latest.cityId,
      independentlyDiscoveredKnowledgeN: latest.independentlyDiscoveredKnowledgeN,
      verifiedConciergeImprovements: latest.verifiedConciergeImprovements,
    }
  : null;

report.llmNote =
  "Local Ollama can accelerate question synthesis and HTML corroboration summaries; worker already calls research_questions.mjs — stale counts often mean catalog saturation per city, not missing LLM.";

const out = path.join(
  repo,
  "docs",
  "engineering-memory",
  "luxora-research-productivity-latest.json",
);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));