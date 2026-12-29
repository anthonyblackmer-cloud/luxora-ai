/**
 * Rapid Destination Onboarding — a mode of the existing intelligence worker.
 * Not a competing research system.
 *
 * Modes:
 * - rapid_destination_onboarding
 * - continuous_destination_intelligence_and_maintenance
 */
import fs from "node:fs";
import path from "node:path";
import { intelligenceRoot, listExperiences, coverageForCity } from "./knowledge_store.mjs";
import {
  getDestination,
  listDestinations,
  patchDestination,
} from "./destination_registry_store.mjs";
import { pickFairNextCity } from "./research_freedom.mjs";
import { researchResourceSnapshot } from "./secure_public_fetch.mjs";
import {
  assessDestinationReadiness,
  persistReadinessAssessment,
} from "./destination_readiness.mjs";
import { isChromeCandidate, looksLikePlaceName } from "./candidate_quality.mjs";
import { isExcludedFromCustomerRecommendations } from "./knowledge_maintenance.mjs";
import { hasRecoverableNewEvidence } from "./verification_policy.mjs";

export const RESEARCH_MODES = Object.freeze({
  RAPID_ONBOARDING: "rapid_destination_onboarding",
  CONTINUOUS_MAINTENANCE: "continuous_destination_intelligence_and_maintenance",
});

export const PREVIEW_ONBOARDING_CITY_IDS = Object.freeze([
  "frankenmuth",
  "wisconsin-dells",
  "charleston",
]);

export const CUSTOMER_FACING_DESCRIPTIONS = Object.freeze({
  frankenmuth:
    "Frankenmuth is a Bavarian-style town on Michigan’s Cass River, known for hearty chicken dinners, Christmas shops, a historic covered bridge, and walkable heritage parks.",
  "wisconsin-dells":
    "Wisconsin Dells is a family resort town on the Wisconsin River, known for waterparks, sandstone dells scenery, boat tours, and outdoor recreation.",
  charleston:
    "Charleston is a historic Lowcountry port city known for antebellum streets, harbor forts, Gullah Geechee culture, church spires, and seafood dining.",
});

const QUEUE_PATH = () => path.join(intelligenceRoot(), "onboarding", "queue.json");
const MAINTENANCE_INTERVAL_MS = 45 * 60 * 1000;
const ONBOARDING_INTERVAL_MS = 10 * 60 * 1000;

function readJson(fp, fallback = null) {
  try {
    if (!fs.existsSync(fp)) return fallback;
    return JSON.parse(fs.readFileSync(fp, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJson(fp, obj) {
  fs.mkdirSync(path.dirname(fp), { recursive: true });
  fs.writeFileSync(fp, JSON.stringify(obj, null, 2));
}

export function loadOnboardingQueue() {
  return (
    readJson(QUEUE_PATH(), null) || {
      schema: "luxora_rapid_onboarding_queue_v1",
      updatedAtUtc: null,
      destinations: {},
    }
  );
}

function saveQueue(doc) {
  doc.updatedAtUtc = new Date().toISOString();
  writeJson(QUEUE_PATH(), doc);
  return doc;
}

export function researchModeForDestination(destinationId) {
  const dest = getDestination(destinationId);
  if (!dest) return RESEARCH_MODES.CONTINUOUS_MAINTENANCE;
  if (dest.publicationStatus === "published_production") {
    return RESEARCH_MODES.CONTINUOUS_MAINTENANCE;
  }
  const queued = loadOnboardingQueue().destinations?.[destinationId];
  if (queued?.active === true) return RESEARCH_MODES.RAPID_ONBOARDING;
  const readiness = assessDestinationReadiness(destinationId);
  if (
    dest.researchEnabled &&
    dest.publicationStatus !== "published_production" &&
    readiness.foundationalInventoryEstablished !== true
  ) {
    return RESEARCH_MODES.RAPID_ONBOARDING;
  }
  return RESEARCH_MODES.CONTINUOUS_MAINTENANCE;
}

export function enqueueRapidOnboarding(
  destinationId,
  { reason = "enrollment", actor = "system" } = {},
) {
  const dest = getDestination(destinationId);
  if (!dest) return { ok: false, reason: "unknown_destination" };
  const doc = loadOnboardingQueue();
  const prev = doc.destinations[destinationId] || {};
  doc.destinations[destinationId] = {
    destinationId,
    active: dest.publicationStatus !== "published_production",
    mode: RESEARCH_MODES.RAPID_ONBOARDING,
    reason,
    actor,
    enrolledAtUtc: dest.updatedAtUtc || new Date().toISOString(),
    queuedAtUtc: prev.queuedAtUtc || new Date().toISOString(),
    lastOnboardingCycleAtUtc: prev.lastOnboardingCycleAtUtc || null,
    cycles: prev.cycles || 0,
    accessTier: dest.accessTier,
    publicationStatus: dest.publicationStatus,
  };
  saveQueue(doc);
  persistReadinessAssessment(destinationId);
  return { ok: true, destination: doc.destinations[destinationId] };
}

export function ensurePreviewCitiesOnboarding() {
  const results = [];
  for (const cityId of PREVIEW_ONBOARDING_CITY_IDS) {
    const dest = getDestination(cityId);
    if (!dest) continue;
    if (dest.publicationStatus === "published_production") continue;
    results.push(
      enqueueRapidOnboarding(cityId, {
        reason: "founder_rapid_onboarding_priority",
        actor: "research_worker",
      }),
    );
  }
  applyCustomerFacingDescriptions();
  syncDestinationImageryFromPhotography();
  return results;
}

export function listActiveOnboardingCityIds(eligible = null) {
  const allowed = eligible ? new Set(eligible) : null;
  const ids = [];
  for (const dest of listDestinations()) {
    if (allowed && !allowed.has(dest.destinationId)) continue;
    if (researchModeForDestination(dest.destinationId) === RESEARCH_MODES.RAPID_ONBOARDING) {
      ids.push(dest.destinationId);
    }
  }
  return ids;
}

export function pickResearchCity(eligible, lastByCity = {}, { cyclesTotal = 0 } = {}) {
  if (!eligible.length) return null;
  const onboarding = listActiveOnboardingCityIds(eligible);
  const maintenance = eligible.filter((id) => !onboarding.includes(id));
  if (!onboarding.length) return pickFairNextCity(eligible, lastByCity);

  // Protect established destinations: every third cycle stays on maintenance.
  if (maintenance.length && cyclesTotal > 0 && cyclesTotal % 3 === 2) {
    return pickFairNextCity(maintenance, lastByCity);
  }

  const scored = onboarding.map((id) => {
    const last = lastByCity[id] ? Date.parse(lastByCity[id]) : 0;
    const ageHrs = Number.isFinite(last) && last > 0 ? (Date.now() - last) / 3600000 : 999;
    const coverage = coverageForCity(id);
    const ready = coverage.laneCounts?.itinerary_ready || 0;
    const awaiting = coverage.laneCounts?.awaiting_corroboration || 0;
    const never = !lastByCity[id] ? 12 : 0;
    return {
      id,
      score: ageHrs * 3 + never + Math.max(0, 8 - ready) + Math.min(6, awaiting / 20),
    };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored[0].id;
}

export function researchIntervalMs({
  maintenanceIntervalMs = MAINTENANCE_INTERVAL_MS,
} = {}) {
  const snap = researchResourceSnapshot();
  if (snap.rssMb > 900 || snap.heapUsedMb > 550) return maintenanceIntervalMs;
  if (listActiveOnboardingCityIds().length) return ONBOARDING_INTERVAL_MS;
  return maintenanceIntervalMs;
}

export function conversionPriorityScore(exp, { onboarding = false } = {}) {
  const blob = `${exp?.category || ""} ${exp?.name || ""}`.toLowerCase();
  let score = 0;
  const lodging = /hotel|lodging|inn|resort|motel|accommodation|suites/.test(blob);
  const attraction =
    /attraction|historic|museum|park|trail|recreation|waterpark|landmark|fort|garden|tour/.test(
      blob,
    );
  const dining = /restaurant|dining|cafe|café|bakery|bistro|grill|kitchen|food/.test(blob);
  if (onboarding) {
    if (lodging) score += 10;
    if (attraction) score += 9;
    if (dining) score += 4;
  } else {
    if (attraction || lodging) score += 5;
    if (dining) score += 3;
  }
  if (exp?.practical?.website) score += 6;
  else if (
    exp?.discoverySourceUrl &&
    !/openstreetmap\.org|overturemaps|geoapify\.com|wikidata\.org/i.test(exp.discoverySourceUrl)
  ) {
    score += 3;
  }
  if (
    /openstreetmap\.org|overturemaps|geoapify\.com|wikidata\.org/i.test(
      String(exp?.discoverySourceUrl || ""),
    ) &&
    !exp?.practical?.website
  ) {
    score -= 4;
  }
  if (Number.isFinite(Number(exp?.geo?.lat)) && Number.isFinite(Number(exp?.geo?.lng))) {
    score += 2;
  }
  if (exp?.discoveryOrigin === "open_intelligence") score += 1;
  if (looksLikePlaceName(exp?.name) && !isChromeCandidate(exp?.name)) score += 2;
  const okEvidenceN = (exp?.evidence || []).filter((e) => e?.ok === true && e?.url).length;
  score += Math.min(10, okEvidenceN * 3);
  const lastAttempt = Date.parse(exp?.lastCorroborationAttemptAtUtc || "");
  if (!Number.isFinite(lastAttempt)) score += 6;
  else {
    const ageHrs = (Date.now() - lastAttempt) / 3600000;
    if (ageHrs >= 3) score += Math.min(4, ageHrs / 6);
    else score -= 8;
  }
  return score;
}

export function selectConversionCandidates(cityId, { limit = 8, onboarding = false } = {}) {
  return listExperiences(cityId)
    .filter(
      (e) =>
        !e.rejected &&
        (!e.verificationIsolated || hasRecoverableNewEvidence(e)) &&
        !e.itineraryReady &&
        !e.operationalFactsVerified &&
        e.status !== "rejected" &&
        looksLikePlaceName(e.name) &&
        !isChromeCandidate(e.name) &&
        !isExcludedFromCustomerRecommendations(e.name, cityId, e),
    )
    .sort(
      (a, b) =>
        conversionPriorityScore(b, { onboarding }) -
        conversionPriorityScore(a, { onboarding }),
    )
    .slice(0, limit);
}

export function markOnboardingCycle(cityId) {
  const doc = loadOnboardingQueue();
  const row = doc.destinations[cityId];
  if (!row) return null;
  row.lastOnboardingCycleAtUtc = new Date().toISOString();
  row.cycles = (row.cycles || 0) + 1;
  const readiness = persistReadinessAssessment(cityId);
  if (
    readiness.readyForFounderReview === true ||
    readiness.publishedProduction === true
  ) {
    row.active = readiness.publishedProduction !== true;
    row.mode =
      readiness.publishedProduction === true
        ? RESEARCH_MODES.CONTINUOUS_MAINTENANCE
        : RESEARCH_MODES.RAPID_ONBOARDING;
    row.readinessState = readiness.state;
  } else {
    row.readinessState = readiness.state;
  }
  saveQueue(doc);
  return row;
}

export function applyCustomerFacingDescriptions() {
  const updated = [];
  for (const [cityId, description] of Object.entries(CUSTOMER_FACING_DESCRIPTIONS)) {
    const dest = getDestination(cityId);
    if (!dest) continue;
    const current = String(dest.descriptions?.en || "");
    if (current === description) continue;
    if (current && !/acceptance test/i.test(current) && current.length >= 40) continue;
    patchDestination(
      cityId,
      { descriptions: { ...(dest.descriptions || {}), en: description } },
      { actor: "rapid_onboarding" },
    );
    updated.push(cityId);
  }
  return updated;
}

export function syncDestinationImageryFromPhotography() {
  const registry = readJson(
    path.join(intelligenceRoot(), "photography", "registry.json"),
    { assignments: {} },
  );
  const updated = [];
  for (const dest of listDestinations()) {
    const assignment = registry.assignments?.[`destination:${dest.destinationId}`];
    const unsplashId = assignment?.unsplashId;
    if (!unsplashId || unsplashId === "luxora-neutral") continue;
    if (unsplashId === "7zLvXcOcu74" && dest.destinationId !== "orlando") continue;
    if (dest.imagery?.unsplashId === unsplashId) continue;
    if (
      !["improved", "verified_published", "catalog_bundled", "founder_forced", "restored"].includes(
        assignment.status,
      )
    ) {
      continue;
    }
    patchDestination(
      dest.destinationId,
      {
        imagery: {
          ...(dest.imagery || {}),
          unsplashId,
          photographyStatus: assignment.status,
          attributionRequired: true,
        },
      },
      { actor: "photography_registry_sync" },
    );
    updated.push({ destinationId: dest.destinationId, unsplashId });
  }
  return updated;
}

export function onboardingStatusPayload() {
  ensurePreviewCitiesOnboarding();
  const queue = loadOnboardingQueue();
  const cities = PREVIEW_ONBOARDING_CITY_IDS.map((cityId) => ({
    cityId,
    mode: researchModeForDestination(cityId),
    queue: queue.destinations[cityId] || null,
    readiness: assessDestinationReadiness(cityId),
  }));
  return {
    schema: "luxora_rapid_destination_onboarding_status_v1",
    atUtc: new Date().toISOString(),
    modes: RESEARCH_MODES,
    intervalMs: researchIntervalMs(),
    queue,
    cities,
    competingIntelligenceSystem: false,
  };
}
