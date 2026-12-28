/**
 * Isolated Luxora destination knowledge store.
 * Completely separate from Discipline/Sentinel trading memory.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { appendJsonlWithRetention } from "./jsonl_retention.mjs";
import {
  listIntelligenceEnrollment,
  PRIMARY_VALIDATION_CITY_ID,
  researchEligibleCityIds,
  LUXORA_INTELLIGENCE_AUTH,
} from "./destination_registry.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "../../../..");
const ROOT = path.join(REPO, ".local-luxora-server", "intelligence");

function ensureDir(p) {
  fs.mkdirSync(p, { recursive: true });
}

function writeJson(fp, obj) {
  ensureDir(path.dirname(fp));
  fs.writeFileSync(fp, JSON.stringify(obj, null, 2));
}

function readJson(fp, fallback = null) {
  try {
    if (!fs.existsSync(fp)) return fallback;
    return JSON.parse(fs.readFileSync(fp, "utf8"));
  } catch {
    return fallback;
  }
}

function appendJsonl(fp, row, retention = {}) {
  ensureDir(path.dirname(fp));
  appendJsonlWithRetention(fp, row, retention);
}

function experienceStableKey(row) {
  const clone = { ...(row || {}) };
  delete clone.updatedAtUtc;
  return JSON.stringify(clone);
}

export function intelligenceRoot() {
  return ROOT;
}

export function cityDir(cityId) {
  return path.join(ROOT, "destinations", cityId);
}

export function ensureEnrollmentOnDisk() {
  const enrollment = listIntelligenceEnrollment();
  writeJson(path.join(ROOT, "enrollment.json"), enrollment);
  for (const d of enrollment.destinations) {
    const dir = cityDir(d.cityId);
    ensureDir(dir);
    const metaPath = path.join(dir, "meta.json");
    const existing = readJson(metaPath, null);
    if (!existing) {
      writeJson(metaPath, {
        schema: "luxora_destination_meta_v1",
        cityId: d.cityId,
        cityName: d.cityName,
        region: d.region,
        enrolledAtUtc: new Date().toISOString(),
        researchEligible: d.researchEligible === true,
        status: d.status,
        qualityValidationPrimary: d.cityId === PRIMARY_VALIDATION_CITY_ID,
        knownExperiencesN: 0,
        discoveredExperiencesN: 0,
        verifiedOperationalFactsN: 0,
        lastResearchAtUtc: null,
        nextPriority: null,
        authorization: LUXORA_INTELLIGENCE_AUTH,
      });
    }
    ensureDir(path.join(dir, "experiences"));
    ensureDir(path.join(dir, "research_queue"));
    ensureDir(path.join(dir, "sentiment"));
    ensureDir(path.join(dir, "deficiencies"));
    ensureDir(path.join(dir, "maintenance"));
  }
  return enrollment;
}

export function loadCityMeta(cityId) {
  return readJson(path.join(cityDir(cityId), "meta.json"), null);
}

export function saveCityMeta(cityId, meta) {
  writeJson(path.join(cityDir(cityId), "meta.json"), {
    ...meta,
    updatedAtUtc: new Date().toISOString(),
  });
}

export function listExperiences(cityId) {
  const dir = path.join(cityDir(cityId), "experiences");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => readJson(path.join(dir, f)))
    .filter(Boolean);
}

export function upsertExperience(cityId, experience) {
  const id =
    experience.id ||
    String(experience.name || "exp")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .slice(0, 64);
  const row = {
    ...experience,
    id,
    cityId,
    updatedAtUtc: new Date().toISOString(),
  };
  const fp = path.join(cityDir(cityId), "experiences", `${id}.json`);
  const prev = readJson(fp, null);
  if (prev && experienceStableKey(prev) === experienceStableKey(row)) {
    return prev;
  }
  writeJson(fp, row);
  return row;
}

export function pushDeficiency(cityId, deficiency) {
  const row = {
    ...deficiency,
    cityId,
    atUtc: new Date().toISOString(),
  };
  appendJsonl(path.join(cityDir(cityId), "deficiencies", "queue.jsonl"), row);
  writeJson(path.join(cityDir(cityId), "deficiencies", "latest.json"), row);
  return row;
}

export function pushResearchQuestion(cityId, question) {
  const row = {
    ...question,
    cityId,
    atUtc: new Date().toISOString(),
    status: question.status || "open",
  };
  appendJsonl(
    path.join(cityDir(cityId), "research_queue", "questions.jsonl"),
    row,
  );
  writeJson(
    path.join(cityDir(cityId), "research_queue", "latest_question.json"),
    row,
  );
  return row;
}

export function recordCycle(summary) {
  appendJsonl(path.join(ROOT, "cycles.jsonl"), summary, { maxLines: 8_000 });
  writeJson(path.join(ROOT, "cycle_latest.json"), summary);
}

export function coverageForCity(cityId, experiencesOpt = null) {
  const experiences = Array.isArray(experiencesOpt)
    ? experiencesOpt
    : listExperiences(cityId);
  const byCategory = {};
  const lanes = {
    discovered: [],
    awaiting_corroboration: [],
    verified: [],
    rejected: [],
    itinerary_ready: [],
    used_in_itinerary: [],
  };
  for (const e of experiences) {
    const c = e.category || "unknown";
    byCategory[c] = (byCategory[c] || 0) + 1;
    const st =
      e.status ||
      (e.rejected
        ? "rejected"
        : e.itineraryReady || e.confidence === "itinerary_ready"
          ? "itinerary_ready"
          : e.operationalFactsVerified
            ? "verified"
            : e.confidence === "awaiting_corroboration"
              ? "awaiting_corroboration"
              : "discovered");
    if (lanes[st]) lanes[st].push(e.id);
    else lanes.discovered.push(e.id);
    if ((e.usedInItineraryCount || 0) > 0) lanes.used_in_itinerary.push(e.id);
  }
  const verified = experiences.filter(
    (e) => e.operationalFactsVerified === true || e.itineraryReady === true,
  ).length;
  const discovered = experiences.filter(
    (e) =>
      (e.source === "discovery" || e.source === "discovery_corroborated") &&
      !e.rejected,
  ).length;
  const curatedSeed = experiences.filter(
    (e) => e.source === "curated_seed",
  ).length;
  const originCounts = {
    originallySeeded: 0,
    independentlyDiscovered: 0,
    unknownOrigin: 0,
  };
  for (const e of experiences) {
    const kind = classifyDiscoveryOrigin(e);
    if (kind === "originally_seeded") originCounts.originallySeeded += 1;
    else if (kind === "independently_discovered")
      originCounts.independentlyDiscovered += 1;
    else originCounts.unknownOrigin += 1;
  }
  return {
    cityId,
    total: experiences.length,
    byCategory,
    lanes,
    laneCounts: Object.fromEntries(
      Object.entries(lanes).map(([k, v]) => [k, v.length]),
    ),
    verifiedOperationalFactsN: verified,
    discoveredN: discovered,
    curatedSeedN: curatedSeed,
    outsideCatalogN: experiences.filter((e) => e.outsideExistingCatalog).length,
    originCounts,
    note: "Record count ≠ expertise. Prefer corroborated, profile-suitable recommendations.",
  };
}

/** Classify experience provenance for growth reporting. */
export function classifyDiscoveryOrigin(e) {
  const origin = String(e.discoveryOrigin || "").toLowerCase();
  const source = String(e.source || "").toLowerCase();
  if (
    source === "curated_seed" ||
    origin === "independent_investigation_seed" ||
    origin === "investigation_seed" ||
    origin === "seed_bootstrap"
  ) {
    return "originally_seeded";
  }
  if (
    source === "discovery" ||
    source === "discovery_trail" ||
    source === "discovery_corroborated" ||
    origin.includes("html") ||
    origin.includes("trail") ||
    origin.includes("organic") ||
    origin === "html_allowlist_discovery" ||
    origin === "discovery_trail"
  ) {
    // Investigation seeds also use discovery_corroborated — prefer origin field
    if (origin === "independent_investigation_seed") return "originally_seeded";
    return "independently_discovered";
  }
  if (e.outsideExistingCatalog === true) return "independently_discovered";
  return "unknown_origin";
}

export function loadLearnedRegions(cityId) {
  return readJson(path.join(cityDir(cityId), "learned_regions.json"), {
    schema: "luxora_learned_regions_v1",
    cityId,
    emergentAreas: [],
    updatedAtUtc: null,
  });
}

export function saveLearnedRegions(cityId, payload) {
  const row = {
    schema: "luxora_learned_regions_v1",
    cityId,
    emergentAreas: payload.emergentAreas || [],
    updatedAtUtc: new Date().toISOString(),
    note: "Autonomously surfaced geography — expands research; never marks destination complete",
  };
  writeJson(path.join(cityDir(cityId), "learned_regions.json"), row);
  return row;
}

export function recordKnowledgeGrowthSnapshot(snapshot) {
  const row = {
    schema: "luxora_knowledge_growth_snapshot_v1",
    atUtc: new Date().toISOString(),
    ...snapshot,
  };
  appendJsonl(path.join(ROOT, "growth", "snapshots.jsonl"), row);
  writeJson(path.join(ROOT, "growth", "latest.json"), row);
  return row;
}

export function listKnowledgeGrowthSnapshots(limit = 400) {
  const fp = path.join(ROOT, "growth", "snapshots.jsonl");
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

export function recordConciergeReachEvent(event) {
  const row = {
    schema: "luxora_concierge_reach_v1",
    atUtc: new Date().toISOString(),
    ...event,
  };
  appendJsonl(path.join(ROOT, "concierge_reach", "events.jsonl"), row);
  writeJson(path.join(ROOT, "concierge_reach", "latest.json"), row);
  return row;
}

export function listConciergeReachEvents(limit = 200) {
  const fp = path.join(ROOT, "concierge_reach", "events.jsonl");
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

export function listDeficiencyHistory(cityId, limit = 80) {
  const fp = path.join(cityDir(cityId), "deficiencies", "queue.jsonl");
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

export function listResearchQuestionHistory(cityId, limit = 80) {
  const fp = path.join(cityDir(cityId), "research_queue", "questions.jsonl");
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

/** Short in-process cache — IC used to rebuild this 5–10× per page load. */
let _dashboardCache = { atMs: 0, payload: null };
const DASHBOARD_CACHE_TTL_MS = 8_000;

export function invalidateDashboardPayloadCache() {
  _dashboardCache = { atMs: 0, payload: null };
}

export function buildDashboardPayload({ bypassCache = false } = {}) {
  const now = Date.now();
  if (
    !bypassCache &&
    _dashboardCache.payload &&
    now - _dashboardCache.atMs < DASHBOARD_CACHE_TTL_MS
  ) {
    return _dashboardCache.payload;
  }
  const enrollment = ensureEnrollmentOnDisk();
  const cycle = readJson(path.join(ROOT, "cycle_latest.json"), null);
  const worker = readJson(path.join(ROOT, "worker_state.json"), null);
  const evalReport = readJson(
    path.join(ROOT, "evaluations", "orlando_20_scenario_latest.json"),
    null,
  );
  const lifecycle = readJson(
    path.join(ROOT, "evaluations", "orlando_lifecycle_demo_latest.json"),
    null,
  );
  const destinations = enrollment.destinations.map((d) => {
    const meta = loadCityMeta(d.cityId) || {};
    // One disk walk per city — coverage + samples previously listed 3×.
    const experiences = listExperiences(d.cityId);
    const coverage = coverageForCity(d.cityId, experiences);
    const latestQ = readJson(
      path.join(cityDir(d.cityId), "research_queue", "latest_question.json"),
      null,
    );
    const latestDef = readJson(
      path.join(cityDir(d.cityId), "deficiencies", "latest.json"),
      null,
    );
    const samples = {
      itineraryReady: experiences
        .filter((e) => e.itineraryReady)
        .slice(0, 6)
        .map((e) => ({
          id: e.id,
          name: e.name,
          outsideCatalog: e.outsideExistingCatalog === true,
          whySpecial: e.whySpecial,
          usedInItineraryCount: e.usedInItineraryCount || 0,
        })),
      rejected: experiences
        .filter((e) => e.rejected)
        .slice(0, 6)
        .map((e) => ({ id: e.id, name: e.name, reason: e.rejectReason })),
    };
    return {
      cityId: d.cityId,
      cityName: d.cityName,
      region: d.region,
      status: d.status,
      researchEligible: d.researchEligible,
      knownAndVerified: coverage.verifiedOperationalFactsN,
      newlyDiscovered: coverage.discoveredN,
      totalRecords: coverage.total,
      laneCounts: coverage.laneCounts,
      coverageByCategory: coverage.byCategory,
      outsideCatalogN: coverage.outsideCatalogN,
      lastResearchAtUtc: meta.lastResearchAtUtc || null,
      nextPriority: meta.nextPriority || latestQ?.question || null,
      outstandingDeficiency: latestDef?.subject || null,
      outstandingDeficiencyDetail: latestDef?.detail || null,
      sourceFreshnessNote: meta.sourceFreshnessNote || null,
      qualityValidationPrimary: d.cityId === PRIMARY_VALIDATION_CITY_ID,
      geographicCoverageGaps: meta.geographicCoverageGaps ?? null,
      researchNeverComplete: meta.researchNeverComplete === true,
      samples,
    };
  });

  const cycles = (() => {
    const fp = path.join(ROOT, "cycles.jsonl");
    if (!fs.existsSync(fp)) return [];
    return fs
      .readFileSync(fp, "utf8")
      .split(/\r?\n/)
      .filter(Boolean)
      .slice(-40)
      .map((l) => {
        try {
          return JSON.parse(l);
        } catch {
          return null;
        }
      })
      .filter(Boolean);
  })();
  const researchByDestination = {};
  for (const c of cycles) {
    const id = c.cityId || "?";
    researchByDestination[id] = (researchByDestination[id] || 0) + 1;
  }

  const payload = {
    schema: "luxora_destination_intelligence_dashboard_v1",
    atUtc: new Date().toISOString(),
    authorization: LUXORA_INTELLIGENCE_AUTH,
    objective:
      "Autonomous travel intelligence — destination expertise that improves itineraries, not research volume theater",
    isolation: {
      disciplineAiTradingUntouched: true,
      separateStore: ROOT,
    },
    enrollment: {
      uiSupportedCount: enrollment.exactUiSupportedCount,
      pendingMapCount: enrollment.pendingCount,
      paywallOfferCount: enrollment.paywallOfferCount,
      primaryValidationCityId: PRIMARY_VALIDATION_CITY_ID,
    },
    statusLanes: {
      discovered: "Raw or filtered discovery candidates",
      awaiting_corroboration: "Need multi-source / primary corroboration",
      verified: "Operational facts corroborated",
      rejected: "Chrome, unreachable, or disqualified",
      itinerary_ready: "Eligible for itinerary candidate selection",
      used_in_itinerary: "Actually incorporated into generated itineraries",
    },
    destinations,
    researchActivityByDestination: researchByDestination,
    operatingCosts: {
      paidApis: false,
      additionalSpending: false,
      fetchMode: "allowlisted_polite_http_only",
      estimated: "house_compute_only",
      note: "No paid review APIs or extra cloud spend in this prototype",
    },
    comparativeEvaluation: evalReport
      ? {
          atUtc: evalReport.atUtc,
          intelligenceWins: evalReport.intelligenceWins,
          baselineWins: evalReport.baselineWins,
          ties: evalReport.ties,
          meaningfulImprovement: evalReport.meaningfulImprovement,
          scenarioCount: evalReport.scenarioCount,
        }
      : null,
    lifecycleDemo: lifecycle
      ? {
          atUtc: lifecycle.atUtc,
          showcaseExperience: lifecycle.showcaseExperience,
          optionBIncludesShowcase: lifecycle.optionBIncludesShowcase,
          validationOk: lifecycle.validation?.ok,
        }
      : null,
    lastCycle: cycle,
    worker,
    researchEligibleCityIds: researchEligibleCityIds(),
    mandate: {
      id: "luxora_autonomous_destination_research_mandate_v1",
      neverComplete: true,
      researchVolumeIsNotSuccess: true,
    },
    sourceRegistry: readJson(path.join(ROOT, "source_registry.json"), null),
    sourceProposalsN: (() => {
      const fp = path.join(ROOT, "source_proposals", "queue.jsonl");
      if (!fs.existsSync(fp)) return 0;
      return fs.readFileSync(fp, "utf8").split(/\r?\n/).filter(Boolean).length;
    })(),
    founderVisibility: {
      discoveriesByDestination: destinations.map((d) => ({
        cityId: d.cityId,
        ready: d.laneCounts?.itinerary_ready || 0,
        awaiting: d.laneCounts?.awaiting_corroboration || 0,
        rejected: d.laneCounts?.rejected || 0,
        outsideCatalog: d.outsideCatalogN || 0,
        usedInItineraries: d.laneCounts?.used_in_itinerary || 0,
        geoGaps: d.geographicCoverageGaps ?? null,
        nextPriority: d.nextPriority,
      })),
      representativeReady: (
        destinations.find((d) => d.qualityValidationPrimary)?.samples
          ?.itineraryReady || []
      ).slice(0, 5),
    },
    successMeasures: [
      "recommendation_quality",
      "factual_reliability",
      "itinerary_usefulness",
      "customer_satisfaction",
      "geographic_and_category_coverage",
    ],
    notSuccessMeasures: ["research_volume", "record_count"],
  };
  _dashboardCache = { atMs: Date.now(), payload };
  return payload;
}

/**
 * Snapshot permanent destination knowledge for recovery.
 * Runtime store stays under .local-luxora-server/ (gitignored).
 * Backups are local only — not committed; restore via restoreIntelligenceBackup.
 */
export function backupIntelligenceStore({ label = "manual" } = {}) {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupRoot = path.join(ROOT, "backups", `${stamp}_${label}`);
  ensureDir(backupRoot);
  // Copy destinations + overlays + enrollment (not huge cycles.jsonl tail-only)
  for (const name of [
    "enrollment.json",
    "source_registry.json",
    "worker_state.json",
    "cycle_latest.json",
  ]) {
    const src = path.join(ROOT, name);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, path.join(backupRoot, name));
    }
  }
  const destSrc = path.join(ROOT, "destinations");
  const destDst = path.join(backupRoot, "destinations");
  if (fs.existsSync(destSrc)) {
    fs.cpSync(destSrc, destDst, { recursive: true });
  }
  const overlaySrc = path.join(ROOT, "overlays");
  if (fs.existsSync(overlaySrc)) {
    const overlayDst = path.join(backupRoot, "overlays");
    ensureDir(overlayDst);
    // Copy the live overlay pair only. Historical timestamped copies are
    // generated snapshots and must not be duplicated into every backup.
    for (const name of [
      "places_overlay_latest.json",
      "places_overlay_previous.json",
    ]) {
      const src = path.join(overlaySrc, name);
      if (fs.existsSync(src)) fs.copyFileSync(src, path.join(overlayDst, name));
    }
  }
  const manifest = {
    schema: "luxora_intelligence_backup_v1",
    atUtc: new Date().toISOString(),
    label,
    backupRoot,
    note: "Local recovery snapshot — not a substitute for production HA",
  };
  writeJson(path.join(backupRoot, "manifest.json"), manifest);
  writeJson(path.join(ROOT, "backups", "latest_manifest.json"), manifest);
  return manifest;
}

export function listIntelligenceBackups() {
  const dir = path.join(ROOT, "backups");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => {
      const manifest = readJson(path.join(dir, d.name, "manifest.json"), {
        backupRoot: path.join(dir, d.name),
      });
      return manifest;
    })
    .sort((a, b) => String(b.atUtc || "").localeCompare(String(a.atUtc || "")));
}

export function restoreIntelligenceBackup(backupRoot) {
  if (!backupRoot || !fs.existsSync(backupRoot)) {
    return { ok: false, reason: "backup_missing" };
  }
  const destSrc = path.join(backupRoot, "destinations");
  if (fs.existsSync(destSrc)) {
    fs.cpSync(destSrc, path.join(ROOT, "destinations"), { recursive: true });
  }
  const overlaySrc = path.join(backupRoot, "overlays");
  if (fs.existsSync(overlaySrc)) {
    fs.cpSync(overlaySrc, path.join(ROOT, "overlays"), { recursive: true });
  }
  for (const name of [
    "enrollment.json",
    "source_registry.json",
    "worker_state.json",
    "cycle_latest.json",
  ]) {
    const src = path.join(backupRoot, name);
    if (fs.existsSync(src)) fs.copyFileSync(src, path.join(ROOT, name));
  }
  return {
    ok: true,
    restoredFrom: backupRoot,
    atUtc: new Date().toISOString(),
  };
}

export { readJson, writeJson, ROOT as INTELLIGENCE_ROOT };
