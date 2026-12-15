/**
 * Luxora Intelligence Center aggregators — read-only over knowledge_store.
 * No trading logic. Honest availability labels; never invent zeros for missing telemetry.
 */
import fs from "node:fs";
import path from "node:path";
import {
  buildDashboardPayload,
  coverageForCity,
  listExperiences,
  loadCityMeta,
  cityDir,
  INTELLIGENCE_ROOT,
  readJson,
  classifyDiscoveryOrigin,
  listKnowledgeGrowthSnapshots,
  listConciergeReachEvents,
  loadLearnedRegions,
  listResearchQuestionHistory,
  listDeficiencyHistory,
} from "./knowledge_store.mjs";
import {
  listIntelligenceEnrollment,
  PRIMARY_VALIDATION_CITY_ID,
  LUXORA_INTELLIGENCE_AUTH,
} from "./destination_registry.mjs";
import { EXPERIENCE_CATEGORIES } from "./experience_profile.mjs";
import {
  DESTINATION_REGIONS,
  discoverEmergentGeographicAreas,
  regionCoverageGaps,
} from "./geographic_taxonomy.mjs";
import { loadPlacesOverlay } from "./knowledge_bridge.mjs";
import { buildSavingsIntelligenceReport } from "../savings_intelligence.mjs";
import { buildLifecycleReachReport } from "./lifecycle_reach.mjs";
import { buildCommercialIntelligenceReport } from "../commercial_intelligence.mjs";
import { loadDiscoveredSources } from "./destination_source_discovery.mjs";
import { getDestination } from "./destination_registry_store.mjs";
import { photographyCenterPayload } from "./photography_intelligence.mjs";

const ROOT = INTELLIGENCE_ROOT;

function readJsonlTail(fp, n = 200) {
  if (!fs.existsSync(fp)) return [];
  return fs
    .readFileSync(fp, "utf8")
    .split(/\r?\n/)
    .filter(Boolean)
    .slice(-n)
    .map((l) => {
      try {
        return JSON.parse(l);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

function dayKey(iso) {
  return String(iso || "").slice(0, 10);
}

function todayUtc() {
  return new Date().toISOString().slice(0, 10);
}

function sumLane(destinations, key) {
  return destinations.reduce(
    (acc, d) => acc + (Number(d.laneCounts?.[key]) || 0),
    0,
  );
}

function listAllExperiences() {
  const enrollment = listIntelligenceEnrollment();
  const out = [];
  for (const d of enrollment.destinations) {
    for (const e of listExperiences(d.cityId)) {
      out.push({ ...e, cityName: d.cityName, region: d.region });
    }
  }
  return out;
}

function loadExperientialLedger() {
  const fp = path.join(ROOT, "experiential", "events.jsonl");
  return readJsonlTail(fp, 500);
}

function experientialSummary() {
  const events = loadExperientialLedger();
  const byType = {};
  for (const e of events) {
    const t = e.type || "unknown";
    byType[t] = (byType[t] || 0) + 1;
  }
  return {
    availability: events.length ? "measured" : "awaiting_instrumentation",
    note: events.length
      ? "Anonymized house ledger events only — no PII; device prefs stay on-device."
      : "Customer itinerary accept/reject/modify telemetry is not yet centrally instrumented. Do not treat ignored recommendations as rejected. Preference data remains on-device (SharedPreferences) until consented aggregate ingest exists.",
    eventCount: events.length,
    byType,
    privacy: {
      personalInformationStoredHere: false,
      individualPreferencesSeparated: true,
      ignoredIsNotRejected: true,
    },
  };
}

function selfEducationLifecycle() {
  const enrollment = listIntelligenceEnrollment();
  const stages = [];
  for (const d of enrollment.destinations) {
    if (!d.researchEligible) continue;
    const def = readJson(
      path.join(cityDir(d.cityId), "deficiencies", "latest.json"),
      null,
    );
    const q = readJson(
      path.join(cityDir(d.cityId), "research_queue", "latest_question.json"),
      null,
    );
    const meta = loadCityMeta(d.cityId) || {};
    const cycle = readJson(path.join(ROOT, "cycle_latest.json"), null);
    stages.push({
      cityId: d.cityId,
      cityName: d.cityName,
      weaknessIdentified: def
        ? {
            subject: def.subject,
            detail: def.detail,
            atUtc: def.atUtc,
          }
        : null,
      researchQuestion: q
        ? { question: q.question, status: q.status, atUtc: q.atUtc }
        : null,
      lastResearchAtUtc: meta.lastResearchAtUtc || null,
      nextPriority: meta.nextPriority || q?.question || null,
      knowledgeRetainedOrRejected: {
        note: "Per-experience status lives in experience files (verified / rejected / awaiting).",
        laneCounts: coverageForCity(d.cityId).laneCounts,
      },
      lastCycleCityMatch: cycle?.cityId === d.cityId,
    });
  }
  return {
    schema: "luxora_self_education_lifecycle_v1",
    objective: "Continuous improvement — not accumulation theater",
    stages,
  };
}

function periodWindow(days) {
  const end = Date.now();
  const start = end - days * 24 * 60 * 60 * 1000;
  return { start, end };
}

function inPeriod(iso, window) {
  const t = Date.parse(iso || "");
  return Number.isFinite(t) && t >= window.start && t <= window.end;
}

/**
 * Knowledge growth reporting — seeded vs organic, unknown geography,
 * self-questions, deficiency churn, concierge reach — across periods.
 * Destination knowledge never treated as permanently complete.
 */
export function buildKnowledgeGrowthReport() {
  const enrollment = listIntelligenceEnrollment();
  const allExps = listAllExperiences();
  const snapshots = listKnowledgeGrowthSnapshots(500);
  const reachEvents = listConciergeReachEvents(200);
  const overlay = loadPlacesOverlay();
  const overlayPlaces = overlay?.places || [];
  const intelOverlayN = overlayPlaces.filter((p) =>
    String(p.id || "").startsWith("intel-"),
  ).length;

  let originallySeeded = 0;
  let independentlyDiscovered = 0;
  let unknownOrigin = 0;
  const previouslyUnknownGeo = [];
  const selfQuestions = [];
  const resolvedDefs = new Set();
  const newDefs = new Set();

  for (const e of allExps) {
    const kind = classifyDiscoveryOrigin(e);
    if (kind === "originally_seeded") originallySeeded += 1;
    else if (kind === "independently_discovered") independentlyDiscovered += 1;
    else unknownOrigin += 1;
  }

  for (const d of enrollment.destinations) {
    if (!d.researchEligible) continue;
    const exps = listExperiences(d.cityId);
    const learned = loadLearnedRegions(d.cityId);
    const emergent = discoverEmergentGeographicAreas(d.cityId, exps);
    for (const a of emergent.slice(0, 8)) {
      previouslyUnknownGeo.push({
        cityId: d.cityId,
        name: a.name,
        mentionCount: a.mentionCount,
      });
    }
    const gaps = regionCoverageGaps(d.cityId, exps, learned);
    for (const q of listResearchQuestionHistory(d.cityId, 40)) {
      if (q.generationKind === "self_generated" || q.origin === "geographic_freedom") {
        selfQuestions.push({
          cityId: d.cityId,
          question: q.question,
          atUtc: q.atUtc,
          origin: q.origin,
        });
      }
    }
    for (const def of listDeficiencyHistory(d.cityId, 40)) {
      if (Array.isArray(def.resolvedSincePrior)) {
        for (const r of def.resolvedSincePrior) resolvedDefs.add(`${d.cityId}:${r}`);
      }
      if (def.newlyIdentified) newDefs.add(`${d.cityId}:${def.subject}`);
    }
    void gaps;
  }

  // Also fold latest snapshots
  for (const s of snapshots.slice(-30)) {
    for (const name of s.previouslyUnknownGeographicAreas || []) {
      if (!previouslyUnknownGeo.some((g) => g.name === name && g.cityId === s.cityId)) {
        previouslyUnknownGeo.push({ cityId: s.cityId, name, fromSnapshot: true });
      }
    }
    for (const q of s.selfGeneratedResearchQuestions || []) {
      selfQuestions.push({ cityId: s.cityId, question: q, atUtc: s.atUtc });
    }
    for (const r of s.resolvedKnowledgeDeficiencies || []) {
      resolvedDefs.add(`${s.cityId}:${r}`);
    }
    for (const n of s.newlyIdentifiedDeficiencies || []) {
      newDefs.add(`${s.cityId}:${n}`);
    }
  }

  const readyOutside = allExps.filter(
    (e) => e.itineraryReady && e.outsideExistingCatalog,
  );
  const usedInItinerary = allExps.filter((e) => (e.usedInItineraryCount || 0) > 0);
  const chatInjections = reachEvents.filter((e) => e.kind === "concierge_chat_hints");
  const placesServed = reachEvents.filter((e) => e.kind === "places_overlay_served");

  function periodBlock(label, daysOrNull) {
    const window = daysOrNull == null ? null : periodWindow(daysOrNull);
    const snaps = window
      ? snapshots.filter((s) => inPeriod(s.atUtc, window))
      : snapshots;
    const reach = window
      ? reachEvents.filter((e) => inPeriod(e.atUtc, window))
      : reachEvents;
    const learnedExps = window
      ? allExps.filter((e) =>
          inPeriod(e.discoveredAtUtc || e.createdAtUtc || e.updatedAtUtc, window),
        )
      : allExps;
    let seeded = 0;
    let organic = 0;
    for (const e of learnedExps) {
      const k = classifyDiscoveryOrigin(e);
      if (k === "originally_seeded") seeded += 1;
      else if (k === "independently_discovered") organic += 1;
    }
    return {
      period: label,
      snapshotCount: snaps.length,
      originallySeededKnowledgeN: seeded,
      independentlyDiscoveredKnowledgeN: organic,
      knowledgeTouchesInPeriod: learnedExps.length,
      conciergeHintInjections: reach.filter((e) => e.kind === "concierge_chat_hints")
        .length,
      placesOverlayServes: reach.filter((e) => e.kind === "places_overlay_served")
        .length,
      researchNeverComplete: true,
    };
  }

  return {
    schema: "luxora_knowledge_growth_report_v1",
    atUtc: new Date().toISOString(),
    policy: {
      predeterminedCitiesAreEnrollmentGatesNotDiscoveryCeilings: true,
      regionChecklistsAreBootstrapOnly: true,
      lifetimeResearchLimits: null,
      destinationPermanentlyComplete: false,
      researchNeverComplete: true,
      paidApis: false,
    },
    distinctions: {
      originallySeededKnowledge: {
        count: originallySeeded,
        note: "curated_seed + investigation seed bootstrap candidates",
      },
      independentlyDiscoveredKnowledge: {
        count: independentlyDiscovered,
        note: "HTML allowlist discovery, discovery trails, organic outside-catalog",
      },
      unknownOriginKnowledge: { count: unknownOrigin },
      previouslyUnknownGeographicAreas: previouslyUnknownGeo.slice(0, 40),
      selfGeneratedResearchQuestions: selfQuestions.slice(-40),
      resolvedKnowledgeDeficiencies: [...resolvedDefs].slice(0, 40),
      newlyIdentifiedDeficiencies: [...newDefs].slice(0, 40),
      verifiedImprovementsToConciergeRecommendations: {
        itineraryReadyOutsideCatalogN: readyOutside.length,
        usedInItineraryExperienceN: usedInItinerary.length,
        overlayIntelPlacesN: intelOverlayN,
        overlayPlacesN: overlayPlaces.length,
        conciergeChatHintInjectionsN: chatInjections.length,
        placesOverlayServedN: placesServed.length,
        sampleReadyOutsideCatalog: readyOutside.slice(0, 8).map((e) => ({
          name: e.name,
          cityId: e.cityId,
          id: e.id,
        })),
        reachProof:
          intelOverlayN > 0 || chatInjections.length > 0
            ? "measured_customer_path"
            : readyOutside.length
              ? "ready_for_overlay_pending_coords_or_serve"
              : "awaiting_verified_discoveries",
        note: "Customer path: verified intel → places overlay (/v1/places) + concierge chat hints. Volume ≠ improvement.",
      },
    },
    growthByPeriod: {
      daily: periodBlock("daily", 1),
      weekly: periodBlock("weekly", 7),
      monthly: periodBlock("monthly", 30),
      lifetime: periodBlock("lifetime", null),
    },
    latestSnapshots: snapshots.slice(-5),
  };
}

function effectivenessBlock(dash) {
  const ev = dash.comparativeEvaluation;
  if (!ev) {
    return {
      availability: "awaiting_data",
      note: "No comparative evaluation report on disk. Run /v1/intelligence/evaluate.",
      forbidsEquatingVolumeWithImprovement: true,
    };
  }
  return {
    availability: "measured",
    forbidsEquatingVolumeWithImprovement: true,
    fairComparison: {
      intelligenceWins: ev.intelligenceWins,
      baselineWins: ev.baselineWins,
      ties: ev.ties,
      scenarioCount: ev.scenarioCount,
      meaningfulImprovement: ev.meaningfulImprovement === true,
      claim:
        ev.meaningfulImprovement === true
          ? "Fair eval reports meaningful improvement vs baseline on measured scenarios"
          : "No customer-verified superiority claim — fair eval does not show clear meaningful improvement",
    },
    dimensionsTracked: [
      "itinerary_quality",
      "personalization",
      "geographic_efficiency",
      "recommendation_diversity",
      "factual_accuracy",
      "budget_awareness",
      "local_discovery_value",
    ],
    dimensionsNote:
      "Scenario scores live in evaluations/*.json; volume of discoveries is explicitly not a success measure.",
    usedInItineraryLane: sumLane(dash.destinations, "used_in_itinerary"),
  };
}

export function buildIntelligenceOverview() {
  const dash = buildDashboardPayload();
  const cycles = readJsonlTail(path.join(ROOT, "cycles.jsonl"), 500);
  const today = todayUtc();
  const cyclesToday = cycles.filter((c) => dayKey(c.atUtc || c.finishedAtUtc) === today);
  const sourcesInvestigated = new Set();
  for (const c of cycles) {
    for (const s of c.sourcesInvestigated || c.sources || []) {
      sourcesInvestigated.add(typeof s === "string" ? s : s.id || s.url || JSON.stringify(s));
    }
  }
  const srcReg = dash.sourceRegistry;
  if (srcReg?.entries) {
    for (const e of srcReg.entries) sourcesInvestigated.add(e.id || e.url || e.name);
  }

  const lessons = [];
  for (const d of dash.destinations) {
    if (d.outstandingDeficiency) {
      lessons.push({
        kind: "deficiency",
        cityId: d.cityId,
        text: d.outstandingDeficiencyDetail || d.outstandingDeficiency,
      });
    }
    if (d.nextPriority) {
      lessons.push({
        kind: "priority",
        cityId: d.cityId,
        text: d.nextPriority,
      });
    }
  }

  return {
    schema: "luxora_intelligence_center_overview_v1",
    atUtc: new Date().toISOString(),
    authorization: LUXORA_INTELLIGENCE_AUTH,
    isolation: dash.isolation,
    lifetime: {
      researchCyclesCompleted: cycles.length,
      researchSourcesInvestigated: sourcesInvestigated.size || srcReg?.entryCount || 0,
      destinationsEnrolled: dash.enrollment.uiSupportedCount,
      destinationsPendingMap: dash.enrollment.pendingMapCount,
      citiesTownsNeighborhoodsResearched: dash.destinations.filter(
        (d) => d.lastResearchAtUtc,
      ).length,
      newDiscoveries: sumLane(dash.destinations, "discovered") +
        sumLane(dash.destinations, "awaiting_corroboration"),
      verifiedDiscoveries:
        sumLane(dash.destinations, "verified") +
        sumLane(dash.destinations, "itinerary_ready"),
      rejectedOrUnreliable: sumLane(dash.destinations, "rejected"),
      knowledgeUpdates: cycles.reduce(
        (a, c) => a + (Number(c.knowledgeUpdates) || Number(c.upserted) || 0),
        0,
      ),
      recommendationReadyLocations: sumLane(dash.destinations, "itinerary_ready"),
      lessonsLearnedN: lessons.length,
      activeResearchPriorities: dash.destinations.filter((d) => d.nextPriority).length,
    },
    daily: {
      day: today,
      researchCyclesCompleted: cyclesToday.length,
      citiesTouched: [...new Set(cyclesToday.map((c) => c.cityId).filter(Boolean))],
      lastCycle: dash.lastCycle,
    },
    expenses: {
      ...dash.operatingCosts,
      researchAndApiExpenses: {
        availability: "measured_estimate",
        paidApis: false,
        additionalRecurringSpend: false,
        estimate: "house_compute_only",
        note: "No founder-authorized paid research APIs in this stack. Ticket worker is separate house ops.",
      },
    },
    worker: dash.worker,
    lessonsLearned: lessons.slice(0, 40),
    activePriorities: dash.destinations
      .filter((d) => d.nextPriority)
      .map((d) => ({
        cityId: d.cityId,
        cityName: d.cityName,
        priority: d.nextPriority,
        deficiency: d.outstandingDeficiency,
      })),
    knowledgeGrowth: buildKnowledgeGrowthReport(),
    lifecycleReach: buildLifecycleReachReport(),
    notSuccessMeasures: dash.notSuccessMeasures,
    successMeasures: dash.successMeasures,
  };
}

export function buildDestinationIntelligence(cityId) {
  const dash = buildDashboardPayload();
  const dest =
    dash.destinations.find((d) => d.cityId === cityId) ||
    dash.destinations.find((d) => d.qualityValidationPrimary);
  if (!dest) {
    return { error: "destination_not_found", cityId };
  }
  const experiences = listExperiences(dest.cityId);
  const categoriesExpected = EXPERIENCE_CATEGORIES || [];
  const present = new Set(Object.keys(dest.coverageByCategory || {}));
  const categoryGaps = categoriesExpected.filter((c) => !present.has(c));
  const meta = loadCityMeta(dest.cityId) || {};

  const discovered = loadDiscoveredSources(dest.cityId);
  const registryDest = getDestination(dest.cityId);
  return {
    schema: "luxora_destination_intelligence_detail_v1",
    atUtc: new Date().toISOString(),
    destination: dest,
    publication: registryDest
      ? {
          accessTier: registryDest.accessTier,
          publicationStatus: registryDest.publicationStatus,
          researchEnabled: registryDest.researchEnabled,
        }
      : null,
    researchDepth: {
      totalRecords: dest.totalRecords,
      laneCounts: dest.laneCounts,
      lastResearchAtUtc: dest.lastResearchAtUtc,
      knowledgeFreshness: dest.sourceFreshnessNote || meta.sourceFreshnessNote || null,
      recommendationReadiness: dest.laneCounts?.itinerary_ready || 0,
    },
    discoveredSources: discovered
      ? {
          atUtc: discovered.atUtc,
          autoUseCount: discovered.autoUseCount,
          proposalCount: discovered.proposalCount,
          primary: (discovered.sources || [])
            .filter((s) => s.autoUseAllowed)
            .slice(0, 12)
            .map((s) => ({
              name: s.name,
              url: s.url,
              kind: s.kind,
              authorityScore: s.authorityScore,
              relevanceScore: s.relevanceScore,
              use: s.use,
            })),
          proposed: (discovered.sources || [])
            .filter((s) => !s.autoUseAllowed)
            .slice(0, 8)
            .map((s) => ({
              name: s.name,
              url: s.url,
              kind: s.kind,
              authorityScore: s.authorityScore,
            })),
          geographicBootstrap: discovered.geographicBootstrap || null,
          note: discovered.note,
        }
      : {
          atUtc: null,
          autoUseCount: 0,
          proposalCount: 0,
          primary: [],
          proposed: [],
          note: "Source discovery not yet run for this destination",
        },
    geographicCoverage: (() => {
      const exps = experiences;
      const learned = loadLearnedRegions(dest.cityId);
      const gaps = regionCoverageGaps(dest.cityId, exps, learned);
      return {
        gaps: dest.geographicCoverageGaps,
        gapDetail: dest.outstandingDeficiencyDetail,
        gapDimensions: gaps.gaps || [],
        emergentAreas: gaps.emergentAreas || learned.emergentAreas || [],
        neverComplete: true,
        bootstrapChecklistOnly: !DESTINATION_REGIONS[dest.cityId],
        regionMapBootstrapped: (learned.emergentAreas || []).length > 0,
        lifetimeResearchLimit: null,
        destinationPermanentlyComplete: false,
      };
    })(),
    knowledgeOrigins: coverageForCity(dest.cityId).originCounts || null,
    categoryCoverage: dest.coverageByCategory,
    categoryGaps,
    facets: {
      restaurants: experiences.filter((e) =>
        /dining|restaurant|food|market/i.test(`${e.category} ${e.name}`),
      ).length,
      attractions: experiences.filter((e) =>
        /attraction|museum|historic|garden|park|trail/i.test(
          `${e.category} ${e.name}`,
        ),
      ).length,
      accommodations: experiences.filter((e) =>
        /hotel|stay|lodging|accommodation/i.test(`${e.category} ${e.name}`),
      ).length,
      hiddenGems: experiences.filter((e) => e.outsideExistingCatalog === true).length,
      localExperiences: experiences.filter((e) => e.itineraryReady === true).length,
      seasonalEvents: experiences.filter((e) =>
        /season|festival|event/i.test(`${e.category} ${e.name} ${e.whySpecial || ""}`),
      ).length,
      transportation: experiences.filter((e) =>
        /transit|transport|ferry|rail|bus/i.test(`${e.category} ${e.name}`),
      ).length,
      ticketPricing: {
        availability: "savings_intelligence_via_ticket_worker",
        note: "Savings Intelligence extends ticket_price_worker + deals store — see /v1/intelligence/center/savings.",
      },
      surroundingCommunities: meta.surroundingCommunities || dest.outstandingDeficiencyDetail,
    },
    weaknessesAndGaps: {
      outstandingDeficiency: dest.outstandingDeficiency,
      detail: dest.outstandingDeficiencyDetail,
      categoryGaps,
      awaitingCorroboration: dest.laneCounts?.awaiting_corroboration || 0,
      nextPriority: dest.nextPriority,
    },
    autoEnrollment: {
      note: "New UI-supported destinations appear via destination_registry + ensureEnrollmentOnDisk; pending-map cities show as pending, not researched.",
    },
  };
}

export function searchKnowledgeLibrary({ q = "", status = "", cityId = "", limit = 80 } = {}) {
  const needle = String(q || "").trim().toLowerCase();
  let rows = listAllExperiences();
  if (cityId) rows = rows.filter((e) => e.cityId === cityId);
  if (status) {
    rows = rows.filter((e) => {
      const st =
        e.status ||
        (e.rejected
          ? "rejected"
          : e.itineraryReady
            ? "itinerary_ready"
            : e.operationalFactsVerified
              ? "verified"
              : e.confidence || "discovered");
      return st === status;
    });
  }
  if (needle) {
    rows = rows.filter((e) =>
      `${e.name} ${e.whySpecial || ""} ${e.category || ""} ${e.cityName || ""}`
        .toLowerCase()
        .includes(needle),
    );
  }
  const mapped = rows.slice(0, limit).map((e) => ({
    id: e.id,
    name: e.name,
    cityId: e.cityId,
    cityName: e.cityName,
    category: e.category,
    status: e.status ||
      (e.rejected
        ? "rejected"
        : e.itineraryReady
          ? "itinerary_ready"
          : e.operationalFactsVerified
            ? "verified"
            : "discovered"),
    discoveredVsVerified:
      e.itineraryReady || e.operationalFactsVerified
        ? "verified_or_ready"
        : e.rejected
          ? "rejected"
          : "newly_discovered_or_awaiting",
    confidence: e.confidence || null,
    sources: e.sources || e.sourceRefs || (e.source ? [e.source] : []),
    corroboration: e.corroboration || e.corroborationSummary || null,
    verificationStatus: e.operationalFactsVerified === true,
    itineraryReady: e.itineraryReady === true,
    recommendationEffect:
      e.itineraryReady === true
        ? "eligible_for_customer_recommendations"
        : e.rejected
          ? "excluded_from_recommendations"
          : "not_yet_recommendation_ready",
    knowledgeOriginKind: classifyDiscoveryOrigin(e),
    discoveryOrigin: e.discoveryOrigin || null,
    learnedAtUtc: e.discoveredAtUtc || e.createdAtUtc || e.updatedAtUtc || null,
    updatedAtUtc: e.updatedAtUtc || null,
    whySpecial: e.whySpecial || null,
    outsideExistingCatalog: e.outsideExistingCatalog === true,
    usedInItineraryCount: e.usedInItineraryCount || 0,
  }));
  return {
    schema: "luxora_knowledge_library_v1",
    atUtc: new Date().toISOString(),
    query: { q, status, cityId, limit },
    totalMatched: mapped.length,
    truncated: rows.length > limit,
    entries: mapped,
    lifecycleNote:
      "Tracks discovery → corroboration → verified/ready or rejected. Newly discovered ≠ verified.",
  };
}

export function buildDailyBriefing() {
  const overview = buildIntelligenceOverview();
  const dash = buildDashboardPayload();
  const today = todayUtc();
  const cycles = readJsonlTail(path.join(ROOT, "cycles.jsonl"), 80).filter(
    (c) => dayKey(c.atUtc || c.finishedAtUtc) === today,
  );
  const library = searchKnowledgeLibrary({ limit: 200 });
  const learnedToday = library.entries.filter(
    (e) => dayKey(e.learnedAtUtc || e.updatedAtUtc) === today,
  );
  const valuable = library.entries
    .filter((e) => e.itineraryReady || e.outsideExistingCatalog)
    .slice(0, 12);
  const corrections = library.entries
    .filter((e) => e.status === "rejected")
    .slice(0, 10);

  return {
    schema: "luxora_intelligence_daily_briefing_v1",
    day: today,
    atUtc: new Date().toISOString(),
    whatLearnedToday: {
      cycles: cycles.length,
      cities: overview.daily.citiesTouched,
      knowledgeTouchesToday: learnedToday.length,
      highlights: learnedToday.slice(0, 10).map((e) => ({
        name: e.name,
        cityId: e.cityId,
        status: e.status,
      })),
    },
    mostValuableDiscoveries: valuable.map((e) => ({
      name: e.name,
      cityId: e.cityId,
      why: e.whySpecial,
      ready: e.itineraryReady,
    })),
    previouslyUnknown: valuable
      .filter((e) => e.outsideExistingCatalog)
      .slice(0, 8),
    incorrectOrOutdatedCorrected: corrections.map((e) => ({
      name: e.name,
      cityId: e.cityId,
      status: e.status,
    })),
    knowledgeDeficiencies: overview.lessonsLearned.filter((l) => l.kind === "deficiency"),
    researchUnderway: {
      worker: dash.worker,
      lastCycle: dash.lastCycle,
      priorities: overview.activePriorities,
    },
    conciergePerformanceEvidence: effectivenessBlock(dash),
    operationalProblems: {
      workerRunning: dash.worker?.running ?? dash.worker?.workerRunning ?? null,
      sourceFreshness: dash.destinations.map((d) => ({
        cityId: d.cityId,
        note: d.sourceFreshnessNote,
      })),
    },
    researchCosts: overview.expenses,
    upcomingPriorities: overview.activePriorities,
    experientialLearning: experientialSummary(),
    knowledgeGrowth: buildKnowledgeGrowthReport(),
    savingsIntelligence: buildSavingsIntelligenceReport(),
    photographyIntelligence: (() => {
      try {
        return photographyCenterPayload();
      } catch {
        return {
          schema: "luxora_photography_center_v1",
          available: false,
        };
      }
    })(),
    commercialIntelligence: (() => {
      try {
        return buildCommercialIntelligenceReport();
      } catch {
        return {
          schema: "luxora_commercial_intelligence_report_v1",
          available: false,
        };
      }
    })(),
  };
}

export function buildSystemReport() {
  const overview = buildIntelligenceOverview();
  const dash = buildDashboardPayload();
  const briefing = buildDailyBriefing();
  const selfEdu = selfEducationLifecycle();
  const experiential = experientialSummary();
  const effectiveness = effectivenessBlock(dash);
  const growth = buildKnowledgeGrowthReport();
  const savings = buildSavingsIntelligenceReport();
  const lifecycleReach = buildLifecycleReachReport();
  let commercial = null;
  try {
    commercial = buildCommercialIntelligenceReport();
  } catch {
    commercial = { available: false };
  }
  const primary = buildDestinationIntelligence(PRIMARY_VALIDATION_CITY_ID);

  const report = {
    schema: "luxora_intelligence_system_report_v1",
    generatedAtUtc: new Date().toISOString(),
    authorization: LUXORA_INTELLIGENCE_AUTH,
    purpose:
      "Comprehensive founder briefing for independent review (GPT/Claude). Cite measured fields only.",
    overview,
    lifecycleReach,
    destinationsSummary: dash.destinations.map((d) => ({
      cityId: d.cityId,
      cityName: d.cityName,
      status: d.status,
      researchEligible: d.researchEligible,
      laneCounts: d.laneCounts,
      lastResearchAtUtc: d.lastResearchAtUtc,
      nextPriority: d.nextPriority,
      outstandingDeficiency: d.outstandingDeficiency,
    })),
    primaryDestinationDetail: primary,
    knowledgeLibrarySample: searchKnowledgeLibrary({ limit: 40 }),
    selfEducationLifecycle: selfEdu,
    experientialLearning: experiential,
    intelligenceEffectiveness: effectiveness,
    knowledgeGrowth: growth,
    savingsIntelligence: savings,
    commercialIntelligence: commercial,
    dailyBriefing: briefing,
    honesty: {
      doNotReportUnverifiedAsOperational: true,
      researchVolumeIsNotSuccess: true,
      ignoredRecommendationIsNotRejection: true,
      personalPreferencesNotInDestinationIntelligence: true,
      destinationNeverPermanentlyComplete: true,
      noArbitraryLifetimeResearchLimits: true,
      noFabricatedPricesOrPromoCodes: true,
    },
  };

  const markdown = renderSystemReportMarkdown(report);
  const outDir = path.join(ROOT, "briefings");
  fs.mkdirSync(outDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const jsonPath = path.join(outDir, `system_report_${stamp}.json`);
  const mdPath = path.join(outDir, `system_report_${stamp}.md`);
  fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2));
  fs.writeFileSync(mdPath, markdown);
  fs.writeFileSync(path.join(outDir, "system_report_latest.json"), JSON.stringify(report, null, 2));
  fs.writeFileSync(path.join(outDir, "system_report_latest.md"), markdown);

  return {
    schema: "luxora_intelligence_system_report_export_v1",
    generatedAtUtc: report.generatedAtUtc,
    jsonPath,
    markdownPath: mdPath,
    markdown,
    report,
  };
}

function renderSystemReportMarkdown(report) {
  const o = report.overview;
  const lines = [
    `# Luxora Intelligence System Report`,
    ``,
    `Generated: ${report.generatedAtUtc}`,
    `Authorization: ${report.authorization}`,
    ``,
    `## Overview (lifetime)`,
    `- Research cycles: ${o.lifetime.researchCyclesCompleted}`,
    `- Sources investigated: ${o.lifetime.researchSourcesInvestigated}`,
    `- Destinations enrolled (UI): ${o.lifetime.destinationsEnrolled} (pending map: ${o.lifetime.destinationsPendingMap})`,
    `- Cities with research activity: ${o.lifetime.citiesTownsNeighborhoodsResearched}`,
    `- New / awaiting discoveries: ${o.lifetime.newDiscoveries}`,
    `- Verified / recommendation-ready: ${o.lifetime.verifiedDiscoveries} (ready lane: ${o.lifetime.recommendationReadyLocations})`,
    `- Rejected / unreliable: ${o.lifetime.rejectedOrUnreliable}`,
    `- Active priorities: ${o.lifetime.activeResearchPriorities}`,
    ``,
    `## Daily (${o.daily.day})`,
    `- Cycles today: ${o.daily.researchCyclesCompleted}`,
    `- Cities touched: ${(o.daily.citiesTouched || []).join(", ") || "—"}`,
    ``,
    `## Expenses`,
    `- ${o.expenses.researchAndApiExpenses.note}`,
    ``,
    `## Effectiveness`,
    `- ${report.intelligenceEffectiveness.fairComparison?.claim || report.intelligenceEffectiveness.note}`,
    `- Volume ≠ improvement (contractual).`,
    ``,
    `## Experiential learning`,
    `- Availability: ${report.experientialLearning.availability}`,
    `- ${report.experientialLearning.note}`,
    ``,
    `## Active priorities`,
    ...(report.overview.activePriorities || []).map(
      (p) => `- **${p.cityName}**: ${p.priority}`,
    ),
    ``,
    `## Destination snapshot`,
    ...(report.destinationsSummary || []).map(
      (d) =>
        `- **${d.cityName}** (${d.cityId}) ready=${d.laneCounts?.itinerary_ready ?? 0} awaiting=${d.laneCounts?.awaiting_corroboration ?? 0} rejected=${d.laneCounts?.rejected ?? 0} last=${d.lastResearchAtUtc || "—"}`,
    ),
    ``,
    `## Knowledge growth`,
    `- Originally seeded: ${report.knowledgeGrowth?.distinctions?.originallySeededKnowledge?.count ?? "—"}`,
    `- Independently discovered: ${report.knowledgeGrowth?.distinctions?.independentlyDiscoveredKnowledge?.count ?? "—"}`,
    `- Previously unknown geo areas: ${(report.knowledgeGrowth?.distinctions?.previouslyUnknownGeographicAreas || []).length}`,
    `- Self-generated research questions (sample): ${(report.knowledgeGrowth?.distinctions?.selfGeneratedResearchQuestions || []).length}`,
    `- Concierge reach: ${report.knowledgeGrowth?.distinctions?.verifiedImprovementsToConciergeRecommendations?.reachProof || "—"}`,
    `- Overlay intel places: ${report.knowledgeGrowth?.distinctions?.verifiedImprovementsToConciergeRecommendations?.overlayIntelPlacesN ?? "—"}`,
    `- Lifetime research limits: none · destination permanently complete: false`,
    ``,
    `## Lifecycle reach`,
    `- Acquired: ${report.lifecycleReach?.stages?.knowledgeAcquired?.count ?? "—"}`,
    `- Verified (outside catalog): ${report.lifecycleReach?.stages?.knowledgeVerified?.outsideCatalog ?? "—"} · with coords: ${report.lifecycleReach?.stages?.knowledgeVerified?.withCoordinates ?? "—"}`,
    `- Published overlay intel: ${report.lifecycleReach?.stages?.knowledgePublished?.overlayIntelPlacesN ?? "—"}`,
    `- Consumed: places serves ${report.lifecycleReach?.stages?.knowledgeConsumed?.placesOverlayServedN ?? "—"} · chat hints ${report.lifecycleReach?.stages?.knowledgeConsumed?.conciergeChatHintEventsN ?? "—"}`,
    `- Demonstrated: ${report.lifecycleReach?.stages?.knowledgeDemonstrated?.availability ?? "—"}`,
    ``,
    `## Savings Intelligence`,
    `- Active offers: ${report.savingsIntelligence?.periods?.lifetime?.activeN ?? "—"} (lifetime rows: ${report.savingsIntelligence?.periods?.lifetime?.offersN ?? "—"})`,
    `- Verified active lane: ${report.savingsIntelligence?.lanes?.verified_active ?? "—"}`,
    `- Awaiting verification: ${report.savingsIntelligence?.lanes?.awaiting_verification ?? "—"}`,
    `- Potential savings identified (sum, estimated+verified): $${report.savingsIntelligence?.potentialCustomerSavingsIdentifiedUsd ?? "—"}`,
    `- Coverage gaps: ${(report.savingsIntelligence?.researchCoverageAndDeficiencies || []).length}`,
    `- Worker OK: ${report.savingsIntelligence?.workerHealth?.lastWorkerOk ?? "—"} · paid APIs: no`,
    ``,
    `## Commercial Intelligence`,
    `- Authority stage: ${report.commercialIntelligence?.authority?.activeStage ?? 1} (2–4 not auto-activated)`,
    `- Prospects: ${report.commercialIntelligence?.pipeline?.prospects ?? 0} · Qualified: ${report.commercialIntelligence?.pipeline?.qualifiedOpportunities ?? 0}`,
    `- Pending outreach approvals: ${report.commercialIntelligence?.pipeline?.pendingOutreachApprovals ?? 0}`,
    `- Prospective pipeline USD: ${report.commercialIntelligence?.revenue?.prospectivePipelineUsd ?? 0} (not contracted)`,
    `- Contracted USD: ${report.commercialIntelligence?.revenue?.contractedValueUsd ?? 0} · Collected USD: ${report.commercialIntelligence?.revenue?.collectedRevenueUsd ?? 0}`,
    `- Saleable products: ${report.commercialIntelligence?.catalog?.saleableN ?? 0} · sales@ send authorized: ${report.commercialIntelligence?.mailbox?.sendAuthorized ?? false}`,
    ``,
    `## Honesty constraints`,
    `- Do not report unverified capabilities as operational.`,
    `- Ignored recommendations ≠ rejected.`,
    `- Keep individual customer preferences out of destination intelligence.`,
    `- Destination knowledge continuously evolves — never permanently complete.`,
    ``,
  ];
  return lines.join("\n");
}

export function buildIntelligenceCenterBundle() {
  return {
    schema: "luxora_intelligence_center_bundle_v1",
    atUtc: new Date().toISOString(),
    overview: buildIntelligenceOverview(),
    destinations: buildDashboardPayload().destinations,
    selfEducation: selfEducationLifecycle(),
    experiential: experientialSummary(),
    effectiveness: effectivenessBlock(buildDashboardPayload()),
    knowledgeGrowth: buildKnowledgeGrowthReport(),
    lifecycleReach: buildLifecycleReachReport(),
    savingsIntelligence: buildSavingsIntelligenceReport(),
    commercialIntelligence: (() => {
      try {
        return buildCommercialIntelligenceReport();
      } catch {
        return { available: false };
      }
    })(),
    briefing: buildDailyBriefing(),
  };
}

export {
  experientialSummary,
  selfEducationLifecycle,
  effectivenessBlock,
};
