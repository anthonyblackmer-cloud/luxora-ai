#!/usr/bin/env node
/** Probe verified knowledge → concierge dining context (no OpenAI spend). */
import { buildVerifiedKnowledgeHints } from "../src/luxora_intelligence/knowledge_bridge.mjs";
import { enrichConciergeContextForDining } from "../src/luxora_intelligence/concierge_dining_intelligence.mjs";

const CITIES = [
  { cityId: "orlando", query: "romantic dinner near downtown Orlando" },
  { cityId: "miami", query: "where should we eat seafood in Miami Beach" },
  { cityId: "nyc", query: "where can we get lunch in Manhattan" },
  { cityId: "vegas", query: "where should we eat steak on the Strip" },
  { cityId: "charleston", query: "southern cuisine dinner downtown Charleston" },
];

const results = [];
for (const { cityId, query } of CITIES) {
  const hints = buildVerifiedKnowledgeHints(cityId, { limit: 24 });
  const enriched = enrichConciergeContextForDining({
    cityId,
    userQuery: query,
    messages: [],
    context: { places: hints },
  });
  const places = enriched?.places || enriched?.candidatePlaces || [];
  const titles = places
    .map((p) => p?.title || p?.name)
    .filter(Boolean)
    .slice(0, 6);
  results.push({
    cityId,
    query,
    verifiedHintCount: hints.length,
    diningCandidateCount: places.length,
    sampleTitles: titles,
    ok: hints.length >= 3 && places.length >= 2,
  });
}

const out = {
  schema: "luxora_concierge_retrieval_probe_v1",
  atUtc: new Date().toISOString(),
  citiesProbed: results.length,
  successes: results.filter((r) => r.ok).length,
  results,
};
console.log(JSON.stringify(out, null, 2));
process.exit(results.filter((r) => r.ok).length >= 3 ? 0 : 1);