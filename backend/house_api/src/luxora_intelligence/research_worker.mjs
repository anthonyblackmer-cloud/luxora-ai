/**
 * Shared Luxora Intelligence research worker.
 * One infrastructure · per-destination queues · fair scheduling.
 * Orlando = primary quality-validation destination (more weight, not monopoly).
 *
 * Cycle: discover → filter → corroborate → retain expertise → (itinerary elsewhere)
 * Boundaries: no paid APIs · no access bypass · no fabricated reviews ·
 * no Discipline/Sentinel trading interference.
 */
import fs from "node:fs";
import path from "node:path";
import {
  DESTINATION_SOURCE_ALLOWLIST,
  SOURCE_POLICY,
  seedDeficiencies,
  seedResearchQuestions,
} from "./allowlisted_sources.mjs";
import {
  discoverDestinationSources,
  researchSourcesForDestination,
} from "./destination_source_discovery.mjs";
import {
  PRIMARY_VALIDATION_CITY_ID,
  researchEligibleCityIds,
  LUXORA_INTELLIGENCE_AUTH,
  destinationById,
} from "./destination_registry.mjs";
import {
  ensureEnrollmentOnDisk,
  loadCityMeta,
  saveCityMeta,
  pushDeficiency,
  pushResearchQuestion,
  upsertExperience,
  listExperiences,
  coverageForCity,
  recordCycle,
  writeJson,
  cityDir,
  INTELLIGENCE_ROOT,
  loadLearnedRegions,
  saveLearnedRegions,
  recordKnowledgeGrowthSnapshot,
  listDeficiencyHistory,
} from "./knowledge_store.mjs";
// writeJson used for autonomous question batches
import {
  canonicalDestination,
  geographyLabelEligible,
  pageFitsDestination,
} from "./destination_identity.mjs";
import {
  isChromeCandidate,
  looksLikePlaceName,
  classifyCandidateStatus,
} from "./candidate_quality.mjs";
import { isClosedOrStaleDiningName } from "./dining_venue_facts.mjs";
import {
  isExcludedFromCustomerRecommendations,
  runKnowledgeMaintenancePass,
} from "./knowledge_maintenance.mjs";
import {
  ORLANDO_INVESTIGATION_SEEDS,
  CITY_INVESTIGATION_SEEDS,
  corroborateSeed,
  corroborateHtmlCandidate,
} from "./corroboration.mjs";
import { isInExistingCatalog, loadCatalogTitles } from "./catalog_index.mjs";
import {
  buildSourceRegistry,
  sourceDiversityReport,
  proposeSource,
} from "./source_registry.mjs";
import { generateAutonomousQuestions } from "./research_questions.mjs";
import {
  extractRelatedMentions,
  buildTrailCandidates,
  dedupeExperienceName,
} from "./discovery_trail.mjs";
import {
  regionCoverageGaps,
  DESTINATION_REGIONS,
  discoverEmergentGeographicAreas,
} from "./geographic_taxonomy.mjs";
import { emptyExperienceProfile } from "./experience_profile.mjs";
import { securePublicFetch, researchResourceSnapshot } from "./secure_public_fetch.mjs";
import {
  processProposalQueue,
  loadApprovedResearchLeads,
  adaptiveFetchBudget,
  pickFairNextCity,
  buildResearchPlan,
  persistQuestionActions,
  selectFollowLinks,
  extractHttpLinks,
  findCandidateEvidenceUrls,
  corroborateDiscoveredCandidate,
  extractNamedDiningCandidates,
  shouldSkipFailedUrl,
  recordMethodOutcome,
  recordFetchEvent,
  honestResearchMetrics,
} from "./research_freedom.mjs";
import {
  shouldSkipFetchUrl,
  recordFetchOutcome,
} from "./fetch_reassessment.mjs";
import {
  RESEARCH_MODES,
  conversionPriorityScore,
  ensurePreviewCitiesOnboarding,
  markOnboardingCycle,
  pickResearchCity,
  researchIntervalMs,
  researchModeForDestination,
  selectConversionCandidates,
  syncDestinationImageryFromPhotography,
} from "./destination_onboarding.mjs";
import { persistReadinessAssessment } from "./destination_readiness.mjs";
import { cachedPublicFetch, writeCachedSource } from "./source_cache.mjs";

let intelligenceCycleInFlight = false;

export function isIntelligenceCycleInFlight() {
  return intelligenceCycleInFlight === true;
}

const DEFAULT_INTERVAL_MS = 45 * 60 * 1000;

function cityName(cityId) {
  return destinationById(cityId)?.city || cityId;
}

/** Two-mode pick: rapid onboarding vs continuous maintenance. */
export function pickNextCity(eligible, lastByCity = {}, opts = {}) {
  return pickResearchCity(eligible, lastByCity, opts);
}

export async function politeFetchText(url, { timeoutMs = 14000, cityId = null, method = "secure_get" } = {}) {
  const skip = shouldSkipFetchUrl(url);
  if (skip.skip) {
    const blocked = {
      ok: false,
      reason: skip.reason || "url_failure_cooldown",
      reassessmentSkip: true,
      untilUtc: skip.untilUtc || null,
      status: null,
      robotsDenied: /robots|access_denied/i.test(String(skip.lastReason || "")),
    };
    try {
      recordFetchEvent({
        url,
        cityId,
        method,
        ok: false,
        status: null,
        reason: blocked.reason,
        robotsDenied: blocked.robotsDenied === true,
        cacheHit: false,
        reassessmentSkip: true,
      });
    } catch {
      /* ledger optional */
    }
    return blocked;
  }

  const fetched = await cachedPublicFetch(
    url,
    (freshUrl) => securePublicFetch(freshUrl, { timeoutMs }),
    { cityId, kind: method },
  );
  try {
    recordFetchEvent({
      url,
      cityId,
      method,
      ok: fetched.ok === true,
      status: fetched.status || null,
      reason: fetched.reason || (fetched.cacheHit ? "cache_hit" : null),
      robotsDenied: fetched.robotsDenied === true,
      cacheHit: fetched.cacheHit === true,
    });
  } catch {
    /* ledger optional */
  }
  // Cache hits are productive freshness reuse — do not count as failure loops.
  if (fetched.cacheHit !== true) {
    try {
      recordFetchOutcome(url, fetched, { cityId });
    } catch {
      /* reassessment optional */
    }
  }
  if (fetched.ok && fetched.cacheHit !== true) {
    try {
      writeCachedSource(url, fetched, { cityId, kind: method });
    } catch {
      /* cache optional */
    }
  }
  return fetched;
}

function decodeHtmlEntities(s) {
  return String(s || "")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, "&")
    .replace(/&ndash;/g, "-")
    .replace(/&nbsp;/g, " ");
}

function pageLooksOffDestination(html, dest = {}) {
  const identity = canonicalDestination(dest.destinationId || dest.cityId || dest) || dest;
  return pageFitsDestination(html, identity) !== true;
}

/** Extract candidate titles from HTML — filter chrome aggressively. */
function extractCandidateTitles(html, limit = 10) {
  if (!html) return [];
  const titles = [];
  const fromHeading = (re) =>
    [...html.matchAll(re)].map((m) =>
      decodeHtmlEntities(m[1].replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim(),
    );
  const placeKeyword =
    /\b(park|garden|museum|market|springs?|trail|theater|theatre|gallery|zoo|aquarium|pier|beach|village|district|tower|farm|orchard|winery|brewery|cafe|café|bakery|restaurant|bistro|hotel|inn|resort|tour|boat|kayak|spa|grill|kitchen|tavern|bar|kabab|kebab)\b/i;
  const fromLinks = [...html.matchAll(/<a[^>]+href=["'][^"']+["'][^>]*>(.*?)<\/a>/gis)]
    .map((m) => decodeHtmlEntities(m[1].replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim())
    .filter((t) => looksLikePlaceName(t) && (placeKeyword.test(t) || t.split(/\s+/).length >= 2));

  for (const t of [
    ...fromHeading(/<h2[^>]*>(.*?)<\/h2>/gis),
    ...fromHeading(/<h3[^>]*>(.*?)<\/h3>/gis),
    ...fromLinks,
  ]) {
    if (isChromeCandidate(t)) continue;
    if (!looksLikePlaceName(t)) continue;
    if (!placeKeyword.test(t) && t.split(/\s+/).length < 2) continue;
    if (!titles.includes(t)) titles.push(t);
    if (titles.length >= limit) break;
  }
  return titles;
}

/**
 * Probe allowlisted sentiment-capable sources for name mentions of ready experiences.
 * Does not fabricate reviews. Mentions are mention_only — not consensus verification.
 */
async function probeSentimentMentions(cityId, sources, sourceResults) {
  const sentimentSources = sources
    .filter((s) =>
      /local_publication|community_discussion|restaurant_publication|travel_forum/.test(
        String(s.kind || ""),
      ),
    )
    .slice(0, cityId === PRIMARY_VALIDATION_CITY_ID ? 2 : 1);
  if (!sentimentSources.length) {
    return { probedSources: 0, mentionHits: 0, experiencesTouched: [] };
  }
  const ready = listExperiences(cityId)
    .filter(
      (e) =>
        !e.rejected &&
        (e.itineraryReady === true || e.operationalFactsVerified === true) &&
        e.sentimentVerified !== true,
    )
    .slice(0, cityId === PRIMARY_VALIDATION_CITY_ID ? 6 : 4);
  if (!ready.length) {
    return { probedSources: 0, mentionHits: 0, experiencesTouched: [] };
  }

  let mentionHits = 0;
  const touched = new Set();
  for (const src of sentimentSources) {
    const fetched = await politeFetchText(src.url);
    sourceResults.push({
      sourceId: `sentiment_${src.id}`,
      url: src.url,
      kind: src.kind,
      ok: fetched.ok === true,
      status: fetched.status || null,
      reason: fetched.reason || null,
      purpose: "public_sentiment_mention_probe",
    });
    if (!fetched.ok) continue;
    const plain = fetched.text
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .toLowerCase();
    for (const cand of ready) {
      const name = String(cand.name || "").trim();
      if (name.length < 4) continue;
      const nameLc = name.toLowerCase();
      const tokens = nameLc.split(/\s+/).filter((t) => t.length > 2);
      const tokenHits = tokens.filter((t) => plain.includes(t)).length;
      const hit =
        plain.includes(nameLc) ||
        (tokens.length >= 2 && tokenHits >= Math.ceil(tokens.length * 0.7));
      if (!hit) continue;
      mentionHits += 1;
      touched.add(cand.id);
      upsertExperience(cityId, {
        ...cand,
        sentimentMentioned: true,
        // Single allowlisted mention ≠ community consensus
        sentimentVerified: cand.sentimentVerified === true,
        evidence: [
          ...(cand.evidence || []),
          {
            kind: "allowlisted_sentiment_mention",
            sourceId: src.id,
            url: src.url,
            sourceKind: src.kind,
            ok: true,
            sentimentStrength: "mention_only",
            atUtc: new Date().toISOString(),
            note: "Public mention on authorized sentiment-capable source — not fabricated; not consensus",
          },
        ],
      });
    }
  }
  return {
    probedSources: sentimentSources.length,
    mentionHits,
    experiencesTouched: [...touched],
  };
}

function sanitizeLearnedGeography(cityId, destMeta = {}) {
  const prior = loadLearnedRegions(cityId);
  const cleaned = (prior.emergentAreas || []).filter((a) =>
    geographyLabelEligible(typeof a === "string" ? a : a?.name, destMeta),
  );
  saveLearnedRegions(cityId, { emergentAreas: cleaned });
  return { before: (prior.emergentAreas || []).length, after: cleaned.length };
}

function purgeChromeExperiences(cityId) {
  const dir = path.join(cityDir(cityId), "experiences");
  if (!fs.existsSync(dir)) return { purged: 0 };
  let purged = 0;
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json"))) {
    try {
      const row = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
      if (
        isChromeCandidate(row.name) ||
        !looksLikePlaceName(row.name) ||
        row.rejectReason === "chrome_or_non_place_heading" ||
        row.rejectReason === "off_destination_identity" ||
        row.rejectReason === "closed_or_stale_dining_name" ||
        isClosedOrStaleDiningName(row.name) ||
        isExcludedFromCustomerRecommendations(row.name, cityId, row)
      ) {
        const closedOrStale =
          row.rejectReason === "closed_or_stale_dining_name" ||
          isClosedOrStaleDiningName(row.name) ||
          ["closed", "relocated", "rebranded"].includes(row.operatingStatus);
        upsertExperience(cityId, {
          ...row,
          status: "rejected",
          rejected: true,
          recommendable: false,
          retainedHistorically: true,
          rejectReason: closedOrStale
            ? row.rejectReason || "closed_or_stale_venue"
            : row.rejectReason || "chrome_or_non_place_heading",
          confidence: "rejected",
          itineraryReady: false,
          operationalFactsVerified: closedOrStale ? row.operationalFactsVerified : false,
          note: closedOrStale
            ? "Historically retained; excluded from customer recommendations"
            : "Rejected nav/chrome candidate — not an experience",
        });
        purged += 1;
      }
    } catch {
      /* skip */
    }
  }
  return { purged };
}

function ensureCityBootstrap(cityId) {
  const meta = loadCityMeta(cityId);
  const experiences = listExperiences(cityId);
  if (experiences.length === 0) {
    for (const q of seedResearchQuestions(cityId, cityName(cityId))) {
      pushResearchQuestion(cityId, q);
    }
    for (const d of seedDeficiencies(cityId)) {
      pushDeficiency(cityId, d);
    }
  }
  if (meta && !meta.bootstrappedAtUtc) {
    saveCityMeta(cityId, {
      ...meta,
      bootstrappedAtUtc: new Date().toISOString(),
      nextPriority:
        seedResearchQuestions(cityId, cityName(cityId))[0]?.question || null,
    });
  }
}

function statusCounts(cityId) {
  const counts = {
    discovered: 0,
    awaiting_corroboration: 0,
    verified: 0,
    rejected: 0,
    itinerary_ready: 0,
    used_in_itinerary: 0,
    outside_catalog: 0,
  };
  for (const e of listExperiences(cityId)) {
    const st = classifyCandidateStatus(e);
    if (st === "itinerary_ready") counts.itinerary_ready += 1;
    else if (st === "verified") counts.verified += 1;
    else if (st === "rejected") counts.rejected += 1;
    else if (st === "awaiting_corroboration") counts.awaiting_corroboration += 1;
    else counts.discovered += 1;
    if ((e.usedInItineraryCount || 0) > 0) counts.used_in_itinerary += 1;
    if (e.outsideExistingCatalog === true) counts.outside_catalog += 1;
  }
  return counts;
}

async function researchCityOnce(cityId) {
  ensureCityBootstrap(cityId);
  buildSourceRegistry();
  const catalog = loadCatalogTitles();
  const purge = purgeChromeExperiences(cityId);
  let maintenance = null;
  try {
    maintenance = runKnowledgeMaintenancePass(cityId);
  } catch (e) {
    maintenance = { ok: false, reason: e instanceof Error ? e.message : String(e) };
  }
  const destMeta = destinationById(cityId) || {};
  sanitizeLearnedGeography(cityId, destMeta);
  const discoveryMeta = {
    destinationId: cityId,
    city: destMeta.city || cityName(cityId),
    region: destMeta.region,
    country: destMeta.country,
    geo: destMeta.geo,
  };
  const proposalAssessments = processProposalQueue();
  // Autonomous primary-source discovery (wiki as starter only).
  let sourceDiscovery = null;
  try {
    const { loadDiscoveredSources } = await import(
      "./destination_source_discovery.mjs"
    );
    const priorDisc = loadDiscoveredSources(cityId);
    const travelAuto = (priorDisc?.sources || []).filter(
      (s) =>
        s.autoUseAllowed &&
        /tourism|travel|dining|restaurant|publication|chamber|attraction|park|community/.test(
          `${s.kind || ""} ${s.url || ""}`,
        ),
    );
    const needsForce =
      !priorDisc ||
      !(priorDisc.autoUseCount > 0) ||
      travelAuto.length < 2 ||
      (priorDisc.sources || []).every((s) =>
        /encyclopedia|travel_guide/.test(String(s.kind || "")),
      );
    sourceDiscovery = await discoverDestinationSources(discoveryMeta, {
      force: needsForce,
    });
  } catch (e) {
    sourceDiscovery = {
      ok: false,
      reason: e instanceof Error ? e.message : String(e),
    };
  }
  const curated = DESTINATION_SOURCE_ALLOWLIST[cityId] || [];
  const approvedLeads = loadApprovedResearchLeads(cityId);
  const sources = researchSourcesForDestination(
    cityId,
    discoveryMeta,
    curated,
    approvedLeads,
  );
  const discoveries = [];
  const rejected = [];
  const corroborated = [];
  const trailIds = [];
  const sourceResults = [];
  const fetchedPages = [];
  const trailAnchors = [];
  const existingNames = listExperiences(cityId).map((e) => e.name);
  const priorExperiences = listExperiences(cityId);
  const qgenEarly = generateAutonomousQuestions(
    cityId,
    cityName(cityId),
    priorExperiences,
  );
  const plan = persistQuestionActions(
    cityId,
    buildResearchPlan({
      cityId,
      cityName: cityName(cityId),
      questions: qgenEarly.questions,
      sources,
      leads: approvedLeads,
    }),
  );
  const coverageNow = coverageForCity(cityId);
  const { globalVerificationBacklogMode } = await import("./conversion_audit.mjs");
  const networkBacklog = globalVerificationBacklogMode();
  const researchMode = researchModeForDestination(cityId);
  const onboarding = researchMode === RESEARCH_MODES.RAPID_ONBOARDING;
  const budget = adaptiveFetchBudget({
    cityId,
    awaitingN: coverageNow.laneCounts?.awaiting_corroboration || 0,
    readyN: coverageNow.laneCounts?.itinerary_ready || 0,
    globalBacklogMode: networkBacklog.active,
  });

  const plannedUrls = new Set(
    (plan.actionable || []).flatMap((a) => a.leadUrls || []),
  );
  const travelScore = (s) => {
    const blob = `${s.kind || ""} ${s.url || ""} ${s.name || ""}`.toLowerCase();
    if (/dhs\.|congress\.gov|federalregister|census\.gov|doi\.gov|noaa\.gov/.test(blob)) {
      return 0;
    }
    if (/tourism|visit|travel|dining|restaurant|chamber|local_publication|community|attraction|park/.test(blob)) {
      return 3;
    }
    if (plannedUrls.has(s.url)) return 2;
    return 1;
  };
  const orderedSources = [...sources].sort((a, b) => travelScore(b) - travelScore(a));
  const seenSrc = new Set();
  const fetchSources = [];
  for (const s of orderedSources) {
    const key = s.url || s.id;
    if (seenSrc.has(key)) continue;
    if (shouldSkipFailedUrl(s.url)) continue;
    try {
      const host = new URL(s.url).hostname.toLowerCase();
      if (
        /florida/i.test(String(destMeta?.region || "")) &&
            /visitnaples\.eu|italia\.it|comune\.napoli|usembassy\.gov/i.test(host)
      ) {
        continue;
      }
    } catch {
      continue;
    }
    seenSrc.add(key);
    fetchSources.push(s);
    if (fetchSources.length >= budget.sourceFetches) break;
  }
  for (const src of fetchSources) {
    const fetched = await politeFetchText(src.url, {
      cityId,
      method: plannedUrls.has(src.url) ? "question_planned_lead" : "research_lead",
    });
    const useful = fetched.ok === true;
    recordMethodOutcome({
      method: plannedUrls.has(src.url) ? "question_planned_lead" : "research_lead",
      url: src.url,
      question: plan.actionable?.[0]?.question || null,
      ok: useful,
      useful: false,
      cityId,
    });
    sourceResults.push({
      sourceId: src.id,
      url: src.url,
      kind: src.kind,
      ok: fetched.ok === true,
      status: fetched.status || null,
      reason: fetched.reason || null,
      discoveryOrigin: src.discoveryOrigin || (curated.some((c) => c.url === src.url) ? "curated_starter" : "research_lead"),
      hardcodedSeed: false,
    });
    if (!fetched.ok) continue;
    if (pageLooksOffDestination(fetched.text, destMeta)) {
      sourceResults[sourceResults.length - 1].reason = "off_destination_page";
      continue;
    }
    fetchedPages.push({
      url: src.url,
      html: fetched.text,
      kind: src.kind,
    });
    const pauseNewLeads =
      onboarding && (coverageNow.laneCounts?.awaiting_corroboration || 0) >= 40;
    const titles = pauseNewLeads
      ? []
      : [
          ...extractCandidateTitles(fetched.text, 10),
          ...extractNamedDiningCandidates(fetched.text, 8),
        ];
    for (const title of titles) {
      if (dedupeExperienceName(title, existingNames)) continue;
      const cand = await corroborateHtmlCandidate(
        title,
        { sourceId: src.id, url: src.url },
        politeFetchText,
      );
      cand.lifecycle = cand.rejected ? "rejected" : "discovered";
      cand.discoveryOrigin = cand.discoveryOrigin || "html_public_discovery";
      cand.discoverySourceUrl = src.url;
      cand.sourceKind = src.kind;
      cand.profile = emptyExperienceProfile({
        ...cand,
        cityId,
        lifecycle: cand.lifecycle,
      });
      const exp = upsertExperience(cityId, cand);
      existingNames.push(exp.name);
      if (exp.rejected) rejected.push(exp.id);
      else discoveries.push(exp.id);
    }
    const diningListingLinks = extractHttpLinks(fetched.text, src.url)
      .filter((u) => /food-drink|food-and-drink|\/dining|restaurants?/i.test(u))
      .slice(0, 2);
    if (budget.linkFollows > 0) {
      const follows = [
        ...diningListingLinks.map((url) => ({
          url,
          kind: "local_publication_dining",
          id: `dining_${url}`,
          name: url,
          discoveryOrigin: "followed_relevant_link",
        })),
        ...selectFollowLinks(fetched.text, src.url, {
          city: discoveryMeta.city,
          region: discoveryMeta.region,
          limit: Math.min(2, budget.linkFollows),
        }),
      ];
      for (const follow of follows) {
        if (fetchSources.length >= budget.sourceFetches + budget.linkFollows) break;
        if (seenSrc.has(follow.url) || shouldSkipFailedUrl(follow.url)) continue;
        try {
          const host = new URL(follow.url).hostname.toLowerCase();
          if (/^(de|pt|es|fr|it)\./.test(host)) continue;
          if (
            /florida/i.test(String(destMeta?.region || "")) &&
            /visitnaples\.eu|italia\.it|comune\.napoli|usembassy\.gov/i.test(host)
          ) {
            continue;
          }
        } catch {
          continue;
        }
        seenSrc.add(follow.url);
        const followed = await politeFetchText(follow.url, {
          cityId,
          method: "followed_relevant_link",
        });
        sourceResults.push({
          sourceId: follow.id,
          url: follow.url,
          kind: follow.kind,
          ok: followed.ok === true,
          status: followed.status || null,
          reason: followed.reason || null,
          discoveryOrigin: "followed_relevant_link",
          hardcodedSeed: false,
        });
        if (!followed.ok) continue;
        fetchedPages.push({
          url: follow.url,
          html: followed.text,
          kind: follow.kind,
        });
        if (/food-drink|food-and-drink|\/dining|restaurant/i.test(follow.url)) {
          const articleLinks = extractHttpLinks(followed.text, follow.url)
            .filter((u) => /tip-jar|restaurant-review|\/food-drink\/[a-z0-9-]+\/[a-z0-9-]+/i.test(u))
            .filter((u) => !/\/category\/|\/page\/|\/feed\/|\/tag\//i.test(u))
            .slice(0, 2);
          for (const articleUrl of articleLinks) {
            if (seenSrc.has(articleUrl) || shouldSkipFailedUrl(articleUrl)) continue;
            seenSrc.add(articleUrl);
            const article = await politeFetchText(articleUrl, {
              cityId,
              method: "followed_dining_article",
            });
            sourceResults.push({
              sourceId: `article_${articleUrl}`,
              url: articleUrl,
              kind: "local_publication_dining_article",
              ok: article.ok === true,
              status: article.status || null,
              reason: article.reason || null,
              discoveryOrigin: "followed_relevant_link",
              hardcodedSeed: false,
            });
            if (!article.ok) continue;
            fetchedPages.push({
              url: articleUrl,
              html: article.text,
              kind: "local_publication_dining_article",
            });
            for (const title of extractNamedDiningCandidates(article.text, 8)) {
              if (dedupeExperienceName(title, existingNames)) continue;
              const cand = await corroborateHtmlCandidate(
                title,
                { sourceId: "dining_article", url: articleUrl },
                politeFetchText,
              );
              cand.discoveryOrigin = "followed_relevant_link";
              cand.discoverySourceUrl = articleUrl;
              cand.category = "restaurant";
              const exp = upsertExperience(cityId, cand);
              existingNames.push(exp.name);
              if (exp.rejected) rejected.push(exp.id);
              else discoveries.push(exp.id);
            }
          }
        }
        for (const title of [
          ...extractCandidateTitles(followed.text, 6),
          ...extractNamedDiningCandidates(followed.text, 6),
        ]) {
          if (dedupeExperienceName(title, existingNames)) continue;
          const cand = await corroborateHtmlCandidate(
            title,
            { sourceId: follow.id, url: follow.url },
            politeFetchText,
          );
          cand.discoveryOrigin = "followed_relevant_link";
          cand.discoverySourceUrl = follow.url;
          const exp = upsertExperience(cityId, cand);
          existingNames.push(exp.name);
          if (exp.rejected) rejected.push(exp.id);
          else discoveries.push(exp.id);
        }
      }
    }
  }

  // Starting-point investigation seeds — useful, never the discovery universe.
  const citySeeds = (
    cityId === PRIMARY_VALIDATION_CITY_ID
      ? ORLANDO_INVESTIGATION_SEEDS
      : CITY_INVESTIGATION_SEEDS[cityId] || []
  ).slice(0, 2);
  for (const seed of citySeeds) {
    const row = await corroborateSeed(seed, (url) =>
      politeFetchText(url, { cityId, method: "hardcoded_investigation_seed" }),
    );
    const exp = upsertExperience(cityId, row);
    if (exp.itineraryReady || exp.operationalFactsVerified) {
      corroborated.push(exp.id);
      for (const src of seed.sources || []) {
        const page = await politeFetchText(src.url, {
          cityId,
          method: "hardcoded_investigation_seed",
        });
        if (!page.ok) continue;
        fetchedPages.push({ url: src.url, html: page.text, kind: src.kind });
        const related = extractRelatedMentions(page.text, seed.name, 3);
        if (related.length) {
          trailAnchors.push({ name: seed.name, related, url: src.url });
        }
        break;
      }
    } else if (exp.rejected) {
      rejected.push(exp.id);
    } else {
      discoveries.push(exp.id);
    }
  }

  // Convert existing relevant discoveries before accumulating new leads.
  const pending = selectConversionCandidates(cityId, {
    limit: onboarding
      ? Math.max(budget.corroborationFetches, 10)
      : budget.corroborationFetches,
    onboarding,
  });
  for (const cand of pending) {
    const extraUrls = [];
    if (cand.practical?.website) extraUrls.push(cand.practical.website);
    if (
      cand.discoverySourceUrl &&
      !/openstreetmap\.org|overturemaps|geoapify\.com|wikidata\.org/i.test(cand.discoverySourceUrl)
    ) {
      extraUrls.push(cand.discoverySourceUrl);
    }
    for (const page of fetchedPages) {
      extraUrls.push(
        ...findCandidateEvidenceUrls(page.html, page.url, cand.name, { limit: 2 }),
      );
    }
    const assessed = await corroborateDiscoveredCandidate({
      candidate: cand,
      cityName: cityName(cityId),
      cityId,
      dest: destMeta,
      fetchedPages,
      fetchText: (url) =>
        politeFetchText(url, { cityId, method: "pending_corroboration" }),
      extraUrls: [...new Set(extraUrls)].slice(0, 4),
      maxFetches: 4,
    });
    assessed.lastCorroborationAttemptAtUtc = new Date().toISOString();
    const exp = upsertExperience(cityId, assessed);
    recordMethodOutcome({
      method: "pending_corroboration",
      url: cand.discoverySourceUrl || cand.name,
      question: plan.actionable?.find((a) => a.method === "corroborate_pending")
        ?.question,
      ok: assessed.itineraryReady === true,
      useful: assessed.itineraryReady === true,
      cityId,
    });
    if (exp.itineraryReady || exp.operationalFactsVerified) corroborated.push(exp.id);
    else if (exp.rejected) rejected.push(exp.id);
  }

  // Bounded trail expansion
  for (const trail of buildTrailCandidates(trailAnchors, { cityId })) {
    if (dedupeExperienceName(trail.name, existingNames)) continue;
    const exp = upsertExperience(cityId, {
      ...trail,
      profile: emptyExperienceProfile({ ...trail, cityId }),
    });
    existingNames.push(exp.name);
    trailIds.push(exp.id);
    discoveries.push(exp.id);
  }

  // Public sentiment strengthening — allowlisted local pubs / community only.
  // Name mentions are recorded as mention_only (not community consensus).
  const sentimentHits = await probeSentimentMentions(
    cityId,
    sources,
    sourceResults,
  );

  // Propose a source if a regional gap lacks allowlisted coverage (queue only)
  const region = DESTINATION_REGIONS[cityId];
  if (region?.extendedDayTrips?.length && cityId === PRIMARY_VALIDATION_CITY_ID) {
    const hasCoastal = sources.some((s) => /beach|coast|cocoa/i.test(s.url + s.id));
    if (!hasCoastal) {
      proposeSource({
        cityId,
        name: "Space Coast / Cocoa Beach tourism",
        url: "https://www.visitspacecoast.com/",
        kind: "tourism_authority",
        reason: "Geographic coverage gap — extended day trips to Space Coast",
        proposedBy: "luxora_intelligence_autonomous",
      });
    }
  }

  const experiences = listExperiences(cityId);
  const counts = statusCounts(cityId);
  const coverage = coverageForCity(cityId);
  const emergentAreas = discoverEmergentGeographicAreas(cityId, experiences);
  const priorLearned = loadLearnedRegions(cityId);
  const mergedEmergent = [
    ...new Map(
      [
        ...(priorLearned.emergentAreas || []),
        ...emergentAreas,
      ]
        .map((a) => {
          const name = typeof a === "string" ? a : a?.name;
          if (!name || !geographyLabelEligible(name, destMeta)) return null;
          return [String(name).toLowerCase(), typeof a === "string" ? { name: a } : a];
        })
        .filter(Boolean),
    ).values(),
  ].slice(0, 40);
  const learned = saveLearnedRegions(cityId, {
    emergentAreas: mergedEmergent,
  });
  const geoGaps = regionCoverageGaps(cityId, experiences, learned);
  const qgen = generateAutonomousQuestions(
    cityId,
    cityName(cityId),
    experiences,
  );
  const nextQuestion = qgen.next || {
    question: `What should Luxora learn next about ${cityName(cityId)}?`,
    category: "general",
    priority: 5,
    status: "open",
    generationKind: "self_generated",
  };
  pushResearchQuestion(cityId, nextQuestion);

  // Persist top open questions for founder visibility
  writeJson(path.join(cityDir(cityId), "research_queue", "autonomous_batch.json"), {
    atUtc: new Date().toISOString(),
    questions: qgen.questions.slice(0, 20),
    geographicCoverage: qgen.geographicCoverage,
    selfGeneratedN: qgen.questions.filter((q) => q.generationKind === "self_generated")
      .length,
    seedTemplateN: qgen.questions.filter((q) => q.generationKind === "seed_template")
      .length,
  });

  const defHistory = listDeficiencyHistory(cityId, 40);
  const prevSubjects = new Set(
    defHistory.slice(0, -1).map((d) => d.subject).filter(Boolean),
  );
  const topGap = geoGaps.gaps?.[0];
  const deficiencySubject = topGap
    ? `geographic_gap_${topGap.dimension}`
    : counts.itinerary_ready < 5
      ? "insufficient_itinerary_ready_expertise"
      : "continuous_maintenance";
  const newlyIdentifiedDeficiency =
    !prevSubjects.has(deficiencySubject) ||
    (topGap &&
      !(defHistory.slice(-3).some((d) =>
        String(d.detail || "").includes((topGap.missing || [])[0] || "__none__"),
      )));
  // Resolved: prior geographic gap subjects no longer present in current gap dimensions
  const currentGapSubjects = new Set(
    (geoGaps.gaps || []).map((g) => `geographic_gap_${g.dimension}`),
  );
  const resolvedDeficiencies = [...prevSubjects].filter(
    (s) =>
      String(s).startsWith("geographic_gap_") && !currentGapSubjects.has(s),
  );

  pushDeficiency(cityId, {
    subject: deficiencySubject,
    detail: topGap
      ? `Missing coverage: ${(topGap.missing || []).slice(0, 4).join(", ")}`
      : counts.itinerary_ready < 5
        ? `Only ${counts.itinerary_ready} itinerary-ready experiences — continue corroboration`
        : "Maintain hours freshness, sentiment, category balance, and emergent geography — destination never complete",
    severity: topGap || counts.itinerary_ready < 5 ? "high" : "medium",
    newlyIdentified: newlyIdentifiedDeficiency === true,
    resolvedSincePrior: resolvedDeficiencies,
  });

  let overlayReach = { placeCount: 0, intelPlaceCount: 0 };
  try {
    const { loadPlacesOverlay } = await import("./knowledge_bridge.mjs");
    const ov = loadPlacesOverlay();
    const places = ov?.places || [];
    overlayReach = {
      placeCount: places.length,
      intelPlaceCount: places.filter((p) =>
        String(p.id || "").startsWith("intel-"),
      ).length,
    };
  } catch {
    /* overlay optional mid-cycle */
  }

  const originCounts = coverage.originCounts || {
    originallySeeded: 0,
    independentlyDiscovered: 0,
    unknownOrigin: 0,
  };
  const readyOutside = experiences.filter(
    (e) => e.itineraryReady && e.outsideExistingCatalog,
  );
  const selfQuestions = qgen.questions.filter(
    (q) => q.generationKind === "self_generated",
  );

  recordKnowledgeGrowthSnapshot({
    cityId,
    originallySeededKnowledgeN: originCounts.originallySeeded,
    independentlyDiscoveredKnowledgeN: originCounts.independentlyDiscovered,
    previouslyUnknownGeographicAreasN: emergentAreas.length,
    previouslyUnknownGeographicAreas: emergentAreas.slice(0, 12).map((a) => a.name),
    selfGeneratedResearchQuestionsN: selfQuestions.length,
    selfGeneratedResearchQuestions: selfQuestions.slice(0, 8).map((q) => q.question),
    resolvedKnowledgeDeficiencies: resolvedDeficiencies,
    newlyIdentifiedDeficiencies: newlyIdentifiedDeficiency
      ? [deficiencySubject]
      : [],
    verifiedConciergeImprovements: {
      itineraryReadyN: counts.itinerary_ready,
      outsideCatalogReadyN: readyOutside.length,
      overlayIntelPlacesN: overlayReach.intelPlaceCount,
      overlayPlacesN: overlayReach.placeCount,
      usedInItineraryLaneN: coverage.laneCounts?.used_in_itinerary || 0,
      note: "Verified ready + overlay intel-* rows are customer-reachable; chat hints inject on /v1/concierge/chat",
    },
    researchNeverComplete: true,
    lifetimeLimitsImposed: false,
  });

  const meta = loadCityMeta(cityId) || { cityId };
  saveCityMeta(cityId, {
    ...meta,
    lastResearchAtUtc: new Date().toISOString(),
    nextPriority: nextQuestion.question,
    sourceFreshnessNote: sourceResults.some((s) => s.ok)
      ? "allowlisted_fetch_ok"
      : "allowlisted_fetch_failed_or_empty",
    knownExperiencesN: coverage.total,
    discoveredExperiencesN: counts.discovered + counts.awaiting_corroboration,
    verifiedOperationalFactsN: counts.verified + counts.itinerary_ready,
    statusLaneCounts: counts,
    originCounts,
    catalogIndexSize: catalog.size,
    lastDiscoveryCount: discoveries.length,
    lastCorroboratedCount: corroborated.length,
    lastRejectedCount: rejected.length,
    lastTrailCount: trailIds.length,
    chromePurgedN: purge.purged,
    maintenance,
    geographicCoverageGaps: geoGaps.gaps?.length || 0,
    emergentGeographicAreasN: emergentAreas.length,
    surroundingCommunities: emergentAreas.slice(0, 12).map((a) => a.name),
    researchNeverComplete: true,
    lifetimeResearchLimit: null,
    destinationPermanentlyComplete: false,
  });

  return {
    cityId,
    discoveriesN: discoveries.length,
    discoveryIds: discoveries.slice(0, 40),
    corroboratedIds: corroborated,
    rejectedIds: rejected,
    trailIds,
    statusLaneCounts: counts,
    originCounts,
    sourceResults,
    sourceDiversity: sourceDiversityReport(sourceResults),
    nextQuestion: nextQuestion.question,
    researchQuestionEnqueuedN: 1,
    researchQuestionsConsideredN: qgen.questions.length,
    autonomousQuestionsN: qgen.questions.length,
    researchBacklogMode: qgen.backlogMode === true,
    awaitingExperiencesN: qgen.awaitingN ?? null,
    selfGeneratedQuestionsN: selfQuestions.length,
    geographicCoverage: geoGaps,
    emergentGeographicAreasN: emergentAreas.length,
    outsideCatalogReadyN: readyOutside.length,
    conciergeReach: overlayReach,
    resolvedDeficiencies,
    newlyIdentifiedDeficiencies: newlyIdentifiedDeficiency
      ? [deficiencySubject]
      : [],
    sentimentProbe: sentimentHits,
    sourceDiscovery: sourceDiscovery
      ? {
          atUtc: sourceDiscovery.atUtc || null,
          skipped: sourceDiscovery.skipped === true,
          autoUseCount: sourceDiscovery.autoUseCount ?? null,
          proposalCount: sourceDiscovery.proposalCount ?? null,
          geographicLabelsN:
            sourceDiscovery.geographicBootstrap?.labelsN ?? null,
          seedOkN: (sourceDiscovery.seedResults || []).filter((s) => s.ok)
            .length,
        }
      : null,
    researchNeverComplete: true,
    maintenance,
    researchPlan: plan,
    questionActions: {
      actionableN: plan.actionable?.length || 0,
      deferredN: plan.deferred?.length || 0,
      deferred: plan.deferred || [],
    },
    adaptiveBudget: budget,
    proposalAssessments: {
      uniqueUrlsN: proposalAssessments.uniqueUrlsN,
      approvedLeadN: proposalAssessments.approvedLeadN,
      rejectedN: proposalAssessments.rejectedN,
    },
    honestMetrics: honestResearchMetrics(),
    resource: researchResourceSnapshot(),
    mandate: "luxora_autonomous_research_freedom_v1",
  };
}

export function readPersistedWorkerState() {
  const statePath = path.join(INTELLIGENCE_ROOT, "worker_state.json");
  try {
    if (fs.existsSync(statePath)) {
      return JSON.parse(fs.readFileSync(statePath, "utf8")) || {};
    }
  } catch {
    /* ignore */
  }
  return {};
}

export function rebuildLastResearchByCityFromCycles() {
  const last = {};
  const fp = path.join(INTELLIGENCE_ROOT, "cycles.jsonl");
  if (!fs.existsSync(fp)) return last;
  for (const line of fs.readFileSync(fp, "utf8").split(/\r?\n/)) {
    if (!line.trim()) continue;
    try {
      const row = JSON.parse(line);
      if (row?.cityId && row?.atUtc) last[row.cityId] = row.atUtc;
    } catch {
      /* skip */
    }
  }
  return last;
}

export function persistWorkerState(patch = {}) {
  const prev = readPersistedWorkerState();
  const next = {
    schema: "luxora_intelligence_worker_state_v1",
    ...prev,
    ...patch,
    lastResearchByCity: {
      ...rebuildLastResearchByCityFromCycles(),
      ...(prev.lastResearchByCity || {}),
      ...(patch.lastResearchByCity || {}),
    },
    authorization: LUXORA_INTELLIGENCE_AUTH,
  };
  writeJson(path.join(INTELLIGENCE_ROOT, "worker_state.json"), next);
  return next;
}

export async function runLuxoraIntelligenceCycle({
  forceCityId = null,
} = {}) {
  intelligenceCycleInFlight = true;
  try {
    return await runLuxoraIntelligenceCycleInner({ forceCityId });
  } finally {
    intelligenceCycleInFlight = false;
  }
}

async function runLuxoraIntelligenceCycleInner({
  forceCityId = null,
} = {}) {
  ensureEnrollmentOnDisk();
  const eligible = researchEligibleCityIds();
  const workerPrev = readPersistedWorkerState();
  const lastByCity = {
    ...rebuildLastResearchByCityFromCycles(),
    ...(workerPrev.lastResearchByCity || {}),
  };
  const cityId =
    forceCityId && eligible.includes(forceCityId)
      ? forceCityId
      : pickNextCity(eligible, lastByCity, {
          cyclesTotal: workerPrev.cyclesTotal || 0,
        });

  if (!cityId) {
    return { ok: false, reason: "no_eligible_destinations" };
  }

  const result = await researchCityOnce(cityId);
  lastByCity[cityId] = new Date().toISOString();

  const laneCounts = result.statusLaneCounts || {};
  const awaitingBacklog = Number(laneCounts.awaiting_corroboration) || 0;
  const readyBacklog = Number(laneCounts.itinerary_ready) || 0;
  const { globalVerificationBacklogMode: globalBkFn } = await import(
    "./conversion_audit.mjs"
  );
  const globalBk = globalBkFn();
  const researchBacklogMode =
    globalBk.active || awaitingBacklog > Math.max(60, readyBacklog * 2);

  let openIntel = null;
  try {
    const { refreshOpenIntelForCity } = await import("./open_intel_lifecycle.mjs");
    openIntel = await refreshOpenIntelForCity(cityId, {
      corroborateLimit: researchBacklogMode
        ? 12
        : researchModeForDestination(cityId) === RESEARCH_MODES.RAPID_ONBOARDING
          ? 8
          : 4,
      skipLeadDiscovery: researchBacklogMode,
    });
  } catch (e) {
    openIntel = {
      ok: false,
      reason: e instanceof Error ? e.message : String(e),
    };
  }

  const cycle = {
    schema: "luxora_intelligence_cycle_v1",
    atUtc: new Date().toISOString(),
    authorization: LUXORA_INTELLIGENCE_AUTH,
    sourcePolicy: SOURCE_POLICY,
    cityId,
    researchMode: researchModeForDestination(cityId),
    primaryValidationCityId: PRIMARY_VALIDATION_CITY_ID,
    ...result,
    openIntel,
    fairSchedule: true,
    fabricatedReviews: false,
    liveMoney: false,
    additionalSpending: false,
  };
  // Geographic resolution before overlay publish — verified discoveries need coords.
  let geoResolution = null;
  try {
    const { resolveMissingGeoForEligibleCities } = await import(
      "./geo_resolution.mjs"
    );
    geoResolution = await resolveMissingGeoForEligibleCities({
      cityIds: [cityId],
      limitPerCity: 30,
    });
  } catch (e) {
    geoResolution = {
      ok: false,
      reason: e instanceof Error ? e.message : String(e),
    };
  }

  // Refresh Places overlay so verified+geo discoveries reach the app without a release.
  let overlayPublish = null;
  try {
    const { persistPlacesOverlayAsync } = await import("./knowledge_bridge.mjs");
    const pub = await persistPlacesOverlayAsync({ force: true });
    overlayPublish = {
      placeCount: pub.overlay?.placeCount ?? 0,
      atUtc: pub.overlay?.atUtc || null,
    };
  } catch {
    /* overlay optional */
  }

  // Photography inventory refresh stays on the research cycle.
  // Acquisition runs on the independent photography scheduler so destination
  // research is not delayed by photo search or provider backoff.
  let photographyPass = null;
  try {
    const { rebuildPhotographyInventory, photographyOperationsReport } = await import(
      "./photography_intelligence.mjs"
    );
    const coverage = await rebuildPhotographyInventory();
    try {
      syncDestinationImageryFromPhotography();
    } catch {
      /* imagery sync optional */
    }
    photographyPass = {
      schema: "luxora_photography_inventory_refresh_v1",
      delegatedAcquisition: true,
      coverage: coverage.totals,
      operations: photographyOperationsReport()?.acquisition || null,
    };
  } catch (e) {
    photographyPass = {
      ok: false,
      reason: e instanceof Error ? e.message : String(e),
    };
  }

  cycle.geoResolution = geoResolution;
  cycle.maintenance = result.maintenance || cycle.maintenance || null;
  cycle.overlayPublish = overlayPublish;
  cycle.photographyPass = photographyPass;
  try {
    cycle.readiness = persistReadinessAssessment(cityId);
    markOnboardingCycle(cityId);
  } catch (e) {
    cycle.readiness = {
      ok: false,
      reason: e instanceof Error ? e.message : String(e),
    };
  }
  recordCycle(cycle);

  persistWorkerState({
    running: true,
    lastCycleAtUtc: cycle.atUtc,
    lastCityId: cityId,
    lastResearchByCity: lastByCity,
    cyclesTotal: (workerPrev.cyclesTotal || 0) + 1,
    intervalMs: workerPrev.intervalMs || DEFAULT_INTERVAL_MS,
  });

  return { ok: true, cycle };
}

export function createLuxoraIntelligenceWorker({
  intervalMs = DEFAULT_INTERVAL_MS,
  isBusy = () => false,
} = {}) {
  const state = {
    schema: "luxora_intelligence_worker_v1",
    running: false,
    intervalMs,
    cyclesTotal: 0,
    lastCycleAtUtc: null,
    nextDueAtUtc: null,
    lastError: null,
    yieldCount: 0,
    lastCityId: null,
    lastResearchByCity: {},
    authorization: LUXORA_INTELLIGENCE_AUTH,
  };
  let timer = null;

  function restoreFromDisk() {
    const persisted = readPersistedWorkerState();
    const rebuilt = rebuildLastResearchByCityFromCycles();
    let cycleLines = 0;
    const cyclePath = path.join(INTELLIGENCE_ROOT, "cycles.jsonl");
    if (fs.existsSync(cyclePath)) {
      cycleLines = fs.readFileSync(cyclePath, "utf8").split(/\r?\n/).filter(Boolean)
        .length;
    }
    state.cyclesTotal = Math.max(Number(persisted.cyclesTotal) || 0, cycleLines);
    state.lastCycleAtUtc = persisted.lastCycleAtUtc || state.lastCycleAtUtc;
    state.lastError = persisted.lastError || null;
    state.yieldCount = persisted.yieldCount || 0;
    state.lastCityId = persisted.lastCityId || null;
    state.lastResearchByCity = {
      ...rebuilt,
      ...(persisted.lastResearchByCity || {}),
    };
    const due = Date.parse(persisted.nextDueAtUtc || "");
    if (Number.isFinite(due) && due > Date.now()) {
      state.nextDueAtUtc = persisted.nextDueAtUtc;
    }
  }

  async function runOnce(force = false) {
    if (!force && state.nextDueAtUtc) {
      const due = Date.parse(state.nextDueAtUtc);
      if (Number.isFinite(due) && Date.now() < due) {
        return { ok: false, reason: "not_due_yet" };
      }
    }
    if (isBusy()) {
      state.yieldCount += 1;
      state.nextDueAtUtc = new Date(Date.now() + 60_000).toISOString();
      persistWorkerState({
        ...state,
      });
      return { ok: false, reason: "yield_busy" };
    }
    try {
      const result = await runLuxoraIntelligenceCycle();
      const persisted = readPersistedWorkerState();
      state.cyclesTotal = persisted.cyclesTotal || state.cyclesTotal + 1;
      state.lastCycleAtUtc = persisted.lastCycleAtUtc || new Date().toISOString();
      const nextInterval = researchIntervalMs({ maintenanceIntervalMs: intervalMs });
      state.nextDueAtUtc = new Date(Date.now() + nextInterval).toISOString();
      state.lastError = result.ok ? null : result.reason || null;
      state.lastCityId = result.cycle?.cityId || persisted.lastCityId || null;
      state.lastResearchByCity = persisted.lastResearchByCity || state.lastResearchByCity;
      persistWorkerState({
        ...state,
        lastCityId: state.lastCityId,
      });
      return result;
    } catch (e) {
      state.lastError = String(e?.message || e);
      state.nextDueAtUtc = new Date(Date.now() + intervalMs).toISOString();
      persistWorkerState(state);
      return { ok: false, error: state.lastError };
    }
  }

  function schedule() {
    ensureEnrollmentOnDisk();
    try {
      ensurePreviewCitiesOnboarding();
    } catch {
      /* onboarding queue optional at boot */
    }
    restoreFromDisk();
    state.running = true;
    if (!state.nextDueAtUtc) {
      state.nextDueAtUtc = new Date(Date.now() + 12_000).toISOString();
    }
    persistWorkerState(state);
    const due = Date.parse(state.nextDueAtUtc || "");
    const delay = Number.isFinite(due)
      ? Math.max(1_000, Math.min(due - Date.now(), 12_000))
      : 12_000;
    setTimeout(() => {
      runOnce(false).catch(() => {});
    }, delay);
    if (timer) clearInterval(timer);
    timer = setInterval(() => {
      runOnce(false).catch(() => {});
    }, 60_000);
  }

  function stop() {
    state.running = false;
    if (timer) clearInterval(timer);
    timer = null;
    persistWorkerState(state);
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
