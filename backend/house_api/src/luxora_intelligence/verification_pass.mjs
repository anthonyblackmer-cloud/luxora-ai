/**
 * Independent corroboration pass for the existing intelligence architecture.
 * Converts backlog candidates without waiting for a full destination research cycle.
 * Resource-aware. Does not discover new leads or publish expansion cities.
 */
import fs from "node:fs";
import path from "node:path";
import { destinationById, researchEligibleCityIds } from "./destination_registry.mjs";
import {
  intelligenceRoot,
  listExperiences,
  upsertExperience,
  writeJson,
} from "./knowledge_store.mjs";
import { researchResourceSnapshot } from "./secure_public_fetch.mjs";
import {
  RESEARCH_MODES,
  conversionPriorityScore,
  researchModeForDestination,
  selectConversionCandidates,
} from "./destination_onboarding.mjs";
import { corroborateDiscoveredCandidate, findCandidateEvidenceUrls } from "./research_freedom.mjs";
import { persistPlacesOverlayAsync } from "./knowledge_bridge.mjs";
import { cachedPagesForCity, cachedPublicFetch, sourceCacheSnapshot } from "./source_cache.mjs";
import {
  alternativeAuthorizedUrls,
  isLeadOnlyVerificationUrl,
} from "./alternative_sources.mjs";
import { isChromeCandidate } from "./candidate_quality.mjs";
import { recategorizeKnowledgeLibraryAsync } from "./experience_category.mjs";
import { securePublicFetch } from "./secure_public_fetch.mjs";
import { recordFetchEvent } from "./research_freedom.mjs";
import { auditConversionFunnel, globalVerificationBacklogMode } from "./conversion_audit.mjs";
import {
  shouldSkipFetchUrl,
  recordFetchOutcome,
} from "./fetch_reassessment.mjs";

async function verificationFetch(url, cityId) {
  const skip = shouldSkipFetchUrl(url);
  if (skip.skip) {
    const blocked = {
      ok: false,
      reason: skip.reason || "url_failure_cooldown",
      reassessmentSkip: true,
      untilUtc: skip.untilUtc || null,
    };
    try {
      recordFetchEvent({
        url,
        cityId,
        method: "independent_corroboration",
        ok: false,
        status: null,
        reason: blocked.reason,
        robotsDenied: false,
        reassessmentSkip: true,
      });
    } catch {
      /* ledger optional */
    }
    return blocked;
  }
  const fetched = await securePublicFetch(url);
  try {
    recordFetchEvent({
      url,
      cityId,
      method: "independent_corroboration",
      ok: fetched.ok === true,
      status: fetched.status || null,
      reason: fetched.reason || null,
      robotsDenied: fetched.robotsDenied === true,
    });
  } catch {
    /* ledger optional */
  }
  try {
    recordFetchOutcome(url, fetched, { cityId });
  } catch {
    /* reassessment optional */
  }
  return fetched;
}

const PASS_INTERVAL_MS = 4 * 60 * 1000;
const ATTEMPT_COOLDOWN_MS = 3 * 60 * 60 * 1000;
const ATTEMPT_COOLDOWN_PARTIAL_MS = 45 * 60 * 1000;

function throughputPath() {
  return path.join(intelligenceRoot(), "verification", "throughput_latest.json");
}

function ledgerPath() {
  return path.join(intelligenceRoot(), "verification", "throughput.jsonl");
}

function readJson(fp, fallback = null) {
  try {
    if (!fs.existsSync(fp)) return fallback;
    return JSON.parse(fs.readFileSync(fp, "utf8"));
  } catch {
    return fallback;
  }
}

function appendJsonl(fp, row) {
  fs.mkdirSync(path.dirname(fp), { recursive: true });
  fs.appendFileSync(fp, JSON.stringify(row) + "\n");
}

export function verificationCapacitySnapshot() {
  const snap = researchResourceSnapshot();
  const backlog = globalVerificationBacklogMode();
  const constrained = snap.rssMb > 900 || snap.heapUsedMb > 550;
  const parallel = !constrained && snap.globalInflight < 2 ? 2 : 1;
  const boost = backlog.severe && !constrained;
  return {
    ...snap,
    constrained,
    parallel,
    candidateLimit: constrained ? 3 : boost ? 10 : backlog.active ? 8 : 6,
    maxFetches: constrained ? 3 : boost ? 5 : 4,
    intervalMs: constrained
      ? 8 * 60 * 1000
      : backlog.severe
        ? 2 * 60 * 1000
        : backlog.active
          ? 3 * 60 * 1000
          : PASS_INTERVAL_MS,
    backlogMode: backlog,
  };
}

function pickVerificationCity() {
  const eligible = researchEligibleCityIds();
  const scored = eligible.map((cityId) => {
    const awaiting = listExperiences(cityId).filter(
      (e) =>
        !e.rejected &&
        !e.itineraryReady &&
        !e.operationalFactsVerified &&
        e.status !== "rejected",
    );
    const onboarding =
      researchModeForDestination(cityId) === RESEARCH_MODES.RAPID_ONBOARDING;
    const priority = awaiting
      .slice()
      .sort(
        (a, b) =>
          conversionPriorityScore(b, { onboarding }) -
          conversionPriorityScore(a, { onboarding }),
      )
      .slice(0, 8)
      .reduce((sum, e) => sum + conversionPriorityScore(e, { onboarding }), 0);
    return {
      cityId,
      score: (onboarding ? 40 : 0) + Math.min(30, awaiting.length / 8) + priority / 8,
    };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored[0]?.cityId || null;
}

function dueForAttempt(exp, { backlogActive = false } = {}) {
  const last = Date.parse(exp.lastCorroborationAttemptAtUtc || "");
  if (!Number.isFinite(last)) return true;
  const okEvidenceN = (exp?.evidence || []).filter((e) => e?.ok === true).length;
  const cooldown =
    backlogActive && okEvidenceN >= 1 ? ATTEMPT_COOLDOWN_PARTIAL_MS : ATTEMPT_COOLDOWN_MS;
  return Date.now() - last >= cooldown;
}

async function mapPool(items, limit, worker) {
  const out = [];
  let i = 0;
  async function run() {
    while (i < items.length) {
      const idx = i;
      i += 1;
      out[idx] = await worker(items[idx], idx);
    }
  }
  const n = Math.max(1, Math.min(limit, items.length || 1));
  await Promise.all(Array.from({ length: n }, () => run()));
  return out;
}

export async function runVerificationPass({
  cityId = null,
  researchBusy = false,
} = {}) {
  const started = Date.now();
  const capacity = verificationCapacitySnapshot();
  const backlog = capacity.backlogMode || globalVerificationBacklogMode();
  if (researchBusy && !backlog.severe) {
    return {
      ok: false,
      reason: "yield_research_cycle",
      capacity,
      atUtc: new Date().toISOString(),
    };
  }
  if (capacity.constrained && capacity.globalInflight > 2) {
    return {
      ok: false,
      reason: "yield_resource_pressure",
      capacity,
      atUtc: new Date().toISOString(),
    };
  }

  const targetCity = cityId || pickVerificationCity();
  if (!targetCity) {
    return { ok: false, reason: "no_eligible_destinations", capacity };
  }
  const dest = destinationById(targetCity) || {};
  const onboarding =
    researchModeForDestination(targetCity) === RESEARCH_MODES.RAPID_ONBOARDING;
  await recategorizeKnowledgeLibraryAsync();
  let chromeSeen = 0;
  for (const city of researchEligibleCityIds()) {
    for (const exp of listExperiences(city)) {
      if (++chromeSeen % 25 === 0) {
        await new Promise((resolve) => setImmediate(resolve));
      }
      if (exp.rejected) continue;
      if (!isChromeCandidate(exp.name)) continue;
      upsertExperience(city, {
        ...exp,
        rejected: true,
        status: "rejected",
        rejectReason: "chrome_or_non_place_heading",
        itineraryReady: false,
        operationalFactsVerified: false,
        recommendable: false,
        retainedHistorically: true,
      });
    }
  }

  const pending = selectConversionCandidates(targetCity, {
    limit: capacity.candidateLimit * 2,
    onboarding,
  })
    .filter((e) => dueForAttempt(e, { backlogActive: backlog.active }))
    .slice(0, capacity.candidateLimit);

  const cachedPages = cachedPagesForCity(targetCity, { limit: 6 });
  const before = auditConversionFunnel();

  const results = await mapPool(pending, capacity.parallel, async (cand) => {
    const t0 = Date.now();
    const extraUrls = [];
    if (cand.practical?.website) extraUrls.push(cand.practical.website);
    if (cand.discoverySourceUrl && !isLeadOnlyVerificationUrl(cand.discoverySourceUrl)) {
      extraUrls.push(cand.discoverySourceUrl);
    }
    extraUrls.push(
      ...alternativeAuthorizedUrls({
        candidate: cand,
        failedUrl: cand.discoverySourceUrl || cand.practical?.website || null,
        cityId: targetCity,
        limit: 3,
      }),
    );
    for (const page of cachedPages) {
      extraUrls.push(
        ...findCandidateEvidenceUrls(page.html, page.url, cand.name, { limit: 2 }),
      );
    }
    const assessed = await corroborateDiscoveredCandidate({
      candidate: cand,
      cityName: dest.city || targetCity,
      cityId: targetCity,
      dest,
      fetchedPages: cachedPages,
      fetchText: (url) =>
        cachedPublicFetch(url, (freshUrl) => verificationFetch(freshUrl, targetCity), {
          cityId: targetCity,
          kind: "corroboration",
        }),
      extraUrls: [...new Set(extraUrls)].slice(0, 5),
      maxFetches: capacity.maxFetches,
    });
    assessed.lastCorroborationAttemptAtUtc = new Date().toISOString();
    assessed.verificationAttempts = (cand.verificationAttempts || 0) + 1;
    if (
      !assessed.itineraryReady &&
      !assessed.rejected &&
      assessed.verificationAttempts >= 6 &&
      assessed.verificationStandard === "insufficient_corroboration"
    ) {
      assessed.verificationIsolated = true;
      assessed.verificationIsolatedAtUtc = new Date().toISOString();
      assessed.note =
        (assessed.note || "") +
        " Isolated from active verification queue after repeated insufficient corroboration.";
    }
    const exp = upsertExperience(targetCity, assessed);
    return {
      name: exp.name,
      category: exp.category || null,
      verified: exp.itineraryReady === true || exp.operationalFactsVerified === true,
      rejected: exp.rejected === true,
      status: exp.status,
      standard: exp.confidence || null,
      ms: Date.now() - t0,
      fetches: assessed.corroborationFetches || 0,
    };
  });

  let overlay = null;
  try {
    const pub = await persistPlacesOverlayAsync({ force: true });
    overlay = { placeCount: pub.overlay?.placeCount ?? 0, atUtc: pub.overlay?.atUtc || null };
  } catch {
    overlay = null;
  }

  const after = auditConversionFunnel();
  const verifiedNow = results.filter((r) => r.verified).length;
  const report = {
    schema: "luxora_verification_pass_v1",
    atUtc: new Date().toISOString(),
    cityId: targetCity,
    researchMode: researchModeForDestination(targetCity),
    capacity,
    attempted: results.length,
    verified: verifiedNow,
    rejected: results.filter((r) => r.rejected).length,
    avgProcessingMs: results.length
      ? Math.round(results.reduce((s, r) => s + r.ms, 0) / results.length)
      : 0,
    elapsedMs: Date.now() - started,
    results,
    overlay,
    funnel: {
      beforeVerified: before.totals.verified,
      afterVerified: after.totals.verified,
      beforeBacklog: before.totals.processingBacklog,
      afterBacklog: after.totals.processingBacklog,
      published: after.totals.published,
    },
    discoveryPaused: true,
    forcedPublication: false,
    verificationStandardsWeakened: false,
    additionalSpending: false,
  };
  writeJson(throughputPath(), report);
  appendJsonl(ledgerPath(), {
    atUtc: report.atUtc,
    cityId: targetCity,
    attempted: report.attempted,
    verified: report.verified,
    avgProcessingMs: report.avgProcessingMs,
    backlog: after.totals.processingBacklog,
    verifiedTotal: after.totals.verified,
  });
  return { ok: true, ...report };
}

export function verificationThroughputReport() {
  const latest = readJson(throughputPath(), null);
  const audit = auditConversionFunnel();
  const rows = [];
  try {
    const raw = fs.readFileSync(ledgerPath(), "utf8").split(/\r?\n/).filter(Boolean);
    for (const line of raw.slice(-200)) {
      try {
        rows.push(JSON.parse(line));
      } catch {
        /* skip */
      }
    }
  } catch {
    /* ledger optional */
  }
  const allRows = [];
  try {
    const raw = fs.readFileSync(ledgerPath(), "utf8").split(/\r?\n/).filter(Boolean);
    for (const line of raw) {
      try {
        allRows.push(JSON.parse(line));
      } catch {
        /* skip */
      }
    }
  } catch {
    /* ledger optional */
  }
  const window24 = 24 * 60 * 60 * 1000;
  const window7 = 7 * 24 * 60 * 60 * 1000;
  const recent = allRows.filter((r) => Date.now() - Date.parse(r.atUtc || 0) < window24);
  const recent7 = allRows.filter((r) => Date.now() - Date.parse(r.atUtc || 0) < window7);
  const verified24h = recent.reduce((s, r) => s + (r.verified || 0), 0);
  const attempted24h = recent.reduce((s, r) => s + (r.attempted || 0), 0);
  const verified7d = recent7.reduce((s, r) => s + (r.verified || 0), 0);
  const attempted7d = recent7.reduce((s, r) => s + (r.attempted || 0), 0);
  const passes7d = recent7.length;
  const hours =
    recent.length >= 2
      ? Math.max(
          0.1,
          (Date.parse(recent[recent.length - 1].atUtc) - Date.parse(recent[0].atUtc)) /
            3600000,
        )
      : null;
  return {
    schema: "luxora_verification_throughput_v1",
    atUtc: new Date().toISOString(),
    latestPass: latest,
    verifiedEntitiesPerHour:
      hours != null ? Math.round((verified24h / hours) * 100) / 100 : audit.effectiveness.verifiedUsableKnowledgePerHour,
    verifiedEntitiesPerDay: verified24h,
    verified7d,
    attempted24h,
    attempted7d,
    passes7d,
    backlogMode: globalVerificationBacklogMode(),
    verificationSuccessRate:
      attempted24h > 0 ? Math.round((1000 * verified24h) / attempted24h) / 10 : null,
    averageVerificationProcessingMs: latest?.avgProcessingMs ?? null,
    backlog: audit.totals.processingBacklog,
    published: audit.totals.published,
    resource: verificationCapacitySnapshot(),
    cache: sourceCacheSnapshot(),
    target: {
      researchTargetPerDay: "50-100 verified entities",
      mandatoryQuota: false,
      note: "Research target based on demonstrated house capacity. Do not manufacture verification success.",
    },
    funnel: audit.totals,
    effectiveness: audit.effectiveness,
  };
}

export function createVerificationScheduler({
  intervalMs = PASS_INTERVAL_MS,
  isBusy = () => false,
} = {}) {
  const state = {
    running: false,
    inFlight: false,
    lastPassAtUtc: null,
    lastError: null,
    passes: 0,
    lastReason: null,
  };
  let timer = null;

  async function runOnce() {
    if (state.inFlight) return { ok: false, reason: "in_flight" };
    state.inFlight = true;
    try {
      const result = await runVerificationPass({ researchBusy: isBusy() === true });
      state.lastPassAtUtc = result.atUtc || new Date().toISOString();
      state.passes += 1;
      state.lastError = result.ok ? null : result.reason || null;
      state.lastReason = result.reason || null;
      return result;
    } catch (e) {
      state.lastError = e instanceof Error ? e.message : String(e);
      return { ok: false, reason: state.lastError };
    } finally {
      state.inFlight = false;
    }
  }

  function schedule() {
    state.running = true;
    setTimeout(() => {
      runOnce().catch(() => {});
    }, 28_000);
    if (timer) clearInterval(timer);
    timer = setInterval(() => {
      runOnce().catch(() => {});
    }, intervalMs);
    if (typeof timer.unref === "function") timer.unref();
  }

  function stop() {
    state.running = false;
    if (timer) clearInterval(timer);
    timer = null;
  }

  return {
    schedule,
    stop,
    runOnce,
    get state() {
      return { ...state };
    },
  };
}

export function recordUnverifiedModelLead(cityId, name) {
  const title = String(name || "").trim();
  if (!cityId || title.length < 3) return null;
  const existing = listExperiences(cityId).find(
    (e) => String(e.name || "").toLowerCase() === title.toLowerCase(),
  );
  if (existing?.itineraryReady || existing?.operationalFactsVerified) return existing;
  return upsertExperience(cityId, {
    ...(existing || {}),
    name: title,
    category: existing?.category || "discovery_candidate",
    status: "awaiting_corroboration",
    itineraryReady: false,
    operationalFactsVerified: false,
    discoveryOrigin: "model_suggestion_unverified",
    confidence: "candidate_unverified",
    recommendable: false,
    note: "Model-generated suggestion recorded as an unverified research lead. Not a customer recommendation until independently verified.",
  });
}
