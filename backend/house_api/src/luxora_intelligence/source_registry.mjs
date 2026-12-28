/**
 * Authorized source registry — access method, reliability, licensing,
 * retention, rate limits, usefulness. New sources may be proposed;
 * auto-use only when policy-satisfied.
 */
import fs from "node:fs";
import path from "node:path";
import { DESTINATION_SOURCE_ALLOWLIST, SOURCE_POLICY } from "./allowlisted_sources.mjs";
import { INTELLIGENCE_ROOT, writeJson, readJson } from "./knowledge_store.mjs";

export { SOURCE_POLICY };

const REGISTRY_PATH = () => path.join(INTELLIGENCE_ROOT, "source_registry.json");
const PROPOSALS_PATH = () =>
  path.join(INTELLIGENCE_ROOT, "source_proposals", "queue.jsonl");

function defaultEntry(cityId, src) {
  return {
    id: `${cityId}:${src.id}`,
    cityId,
    sourceId: src.id,
    name: src.name,
    url: src.url,
    kind: src.kind,
    use: src.use || [],
    accessMethod: "polite_http_get_public_html",
    reliability: src.kind?.includes("official") || src.kind?.includes("state")
      ? "high_primary"
      : src.kind?.includes("tourism")
        ? "high_promotional_bias_possible"
        : src.kind?.includes("community")
          ? "medium_sentiment_not_fact"
          : "medium",
    licensingNote: "Public web page — retain excerpts/metadata only; respect robots and ToS",
    retention: "metadata_and_evidence_snippets_only",
    rateLimitHint: "≤1 fetch per source per city cycle; prefer cache",
    researchUsefulness: src.use?.join(",") || "general",
    policySatisfied: true,
    autoUseAllowed: true,
    untrustedContent: true,
    neverExecutableInstructions: true,
    note: src.note || null,
    registeredAtUtc: new Date().toISOString(),
  };
}

export function buildSourceRegistry() {
  const entries = [];
  for (const [cityId, list] of Object.entries(DESTINATION_SOURCE_ALLOWLIST)) {
    for (const src of list) {
      entries.push(defaultEntry(cityId, src));
    }
  }
  // Shared regional / park authorities (Orlando quality model)
  const shared = [
    {
      cityId: "orlando",
      id: "fl_state_parks",
      name: "Florida State Parks",
      url: "https://www.floridastateparks.org/",
      kind: "official_state_park",
      use: ["springs", "parks", "hours", "fees"],
    },
    {
      cityId: "orlando",
      id: "orange_county",
      name: "Orange County FL",
      url: "https://www.orangecountyfl.net/",
      kind: "county_official",
      use: ["events", "services"],
    },
    {
      cityId: "orlando",
      id: "winter_park",
      name: "City of Winter Park",
      url: "https://cityofwinterpark.org/",
      kind: "municipal_official",
      use: ["parks", "events", "neighborhoods"],
    },
    {
      cityId: "orlando",
      id: "winter_garden",
      name: "City of Winter Garden",
      url: "https://www.cwgardens.com/",
      kind: "municipal_official",
      use: ["downtown", "events"],
    },
    {
      cityId: "orlando",
      id: "visit_florida",
      name: "VISIT FLORIDA",
      url: "https://www.visitflorida.com/",
      kind: "state_tourism",
      use: ["day_trips", "regions"],
    },
    {
      cityId: "*",
      id: "wikipedia_en",
      name: "Wikipedia (English)",
      url: "https://en.wikipedia.org/",
      kind: "public_encyclopedia",
      use: ["identity_corroboration", "history"],
      note: "Existence/history only — not a quality endorsement",
    },
  ];
  for (const s of shared) {
    entries.push(defaultEntry(s.cityId, s));
  }

  const registry = {
    schema: "luxora_intelligence_source_registry_v1",
    atUtc: new Date().toISOString(),
    policy: SOURCE_POLICY,
    autoUseRule:
      "Curated registry entries are starting points. Newly discovered ordinary public leads are assessed automatically for safety and relevance; founder approval is not required for safe public research leads. Auto-use as a lead is not automatic evidence.",
    entries,
    entryCount: entries.length,
  };
  writeJson(REGISTRY_PATH(), registry);
  return registry;
}

export function loadSourceRegistry() {
  return readJson(REGISTRY_PATH(), null) || buildSourceRegistry();
}

export function proposeSource(proposal) {
  const row = {
    schema: "luxora_source_proposal_v1",
    atUtc: new Date().toISOString(),
    status: "queued_for_approval",
    autoUseAllowed: false,
    policySatisfied: false,
    untrustedContent: true,
    neverExecutableInstructions: true,
    ...proposal,
  };
  fs.mkdirSync(path.dirname(PROPOSALS_PATH()), { recursive: true });
  fs.appendFileSync(PROPOSALS_PATH(), JSON.stringify(row) + "\n");
  writeJson(
    path.join(INTELLIGENCE_ROOT, "source_proposals", "latest.json"),
    row,
  );
  return row;
}

export function listSourceProposals(limit = 50) {
  const fp = PROPOSALS_PATH();
  if (!fs.existsSync(fp)) return [];
  return fs
    .readFileSync(fp, "utf8")
    .split(/\r?\n/)
    .filter(Boolean)
    .slice(-limit)
    .map((l) => {
      try {
        return JSON.parse(l);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

export function sourceDiversityReport(sourceResults = []) {
  const byKind = {};
  for (const s of sourceResults) {
    const k = s.kind || "unknown";
    byKind[k] = (byKind[k] || 0) + 1;
  }
  return {
    kinds: byKind,
    distinctKinds: Object.keys(byKind).length,
    okN: sourceResults.filter((s) => s.ok).length,
    failN: sourceResults.filter((s) => !s.ok).length,
  };
}
