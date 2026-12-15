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
  isChromeCandidate,
  looksLikePlaceName,
  classifyCandidateStatus,
} from "./candidate_quality.mjs";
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

const DEFAULT_INTERVAL_MS = 45 * 60 * 1000;

function cityName(cityId) {
  return destinationById(cityId)?.city || cityId;
}

/** Weighted fair pick — Orlando prioritized, never exclusive. */
export function pickNextCity(eligible, lastByCity = {}) {
  if (!eligible.length) return null;
  const now = Date.now();
  const scored = eligible.map((id) => {
    const last = lastByCity[id] ? Date.parse(lastByCity[id]) : 0;
    const ageHrs = Number.isFinite(last) ? (now - last) / 3600000 : 999;
    const primaryBoost = id === PRIMARY_VALIDATION_CITY_ID ? 2.5 : 1;
    const coverage = coverageForCity(id);
    const deficiencyBoost = coverage.verifiedOperationalFactsN < 3 ? 1.8 : 1;
    return {
      id,
      score: ageHrs * primaryBoost * deficiencyBoost + Math.random() * 0.01,
    };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored[0].id;
}

export async function politeFetchText(url, { timeoutMs = 14000 } = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: {
        "User-Agent":
          "LuxoraIntelligenceBot/1.0 (+https://luxoratravelapp.com; research; respectful)",
        Accept: "text/html,application/xhtml+xml",
      },
      redirect: "follow",
    });
    if (!res.ok) {
      return { ok: false, status: res.status, reason: `http_${res.status}` };
    }
    const text = await res.text();
    return { ok: true, status: res.status, text };
  } catch (e) {
    return { ok: false, reason: String(e?.message || e).slice(0, 200) };
  } finally {
    clearTimeout(t);
  }
}

/** Extract candidate titles from HTML — filter chrome aggressively. */
function extractCandidateTitles(html, limit = 10) {
  if (!html) return [];
  const titles = [];
  const fromHeading = (re) =>
    [...html.matchAll(re)].map((m) =>
      m[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(),
    );
  const fromLinks = [...html.matchAll(/<a[^>]+href=["'][^"']+["'][^>]*>(.*?)<\/a>/gis)]
    .map((m) => m[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim())
    .filter((t) => looksLikePlaceName(t));

  for (const t of [
    ...fromHeading(/<h2[^>]*>(.*?)<\/h2>/gis),
    ...fromHeading(/<h3[^>]*>(.*?)<\/h3>/gis),
    ...fromLinks,
  ]) {
    if (isChromeCandidate(t)) continue;
    if (!looksLikePlaceName(t)) continue;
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

function purgeChromeExperiences(cityId) {
  const dir = path.join(cityDir(cityId), "experiences");
  if (!fs.existsSync(dir)) return { purged: 0 };
  let purged = 0;
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json"))) {
    try {
      const row = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
      if (isChromeCandidate(row.name) || row.rejectReason === "chrome_or_non_place_heading") {
        // Keep as rejected record for audit, rewrite status
        upsertExperience(cityId, {
          ...row,
          status: "rejected",
          rejected: true,
          rejectReason: row.rejectReason || "chrome_or_non_place_heading",
          confidence: "rejected",
          itineraryReady: false,
          operationalFactsVerified: false,
          note: "Rejected nav/chrome candidate — not an experience",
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
  const destMeta = destinationById(cityId) || {};
  const discoveryMeta = {
    destinationId: cityId,
    city: destMeta.city || cityName(cityId),
    region: destMeta.region,
    country: destMeta.country,
  };
  // Autonomous primary-source discovery (wiki as starter only).
  let sourceDiscovery = null;
  try {
    // Refresh when empty or still encyclopedia-only (no auto-use primaries).
    const { loadDiscoveredSources } = await import(
      "./destination_source_discovery.mjs"
    );
    const priorDisc = loadDiscoveredSources(cityId);
    const needsForce =
      !priorDisc ||
      !(priorDisc.autoUseCount > 0) ||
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
  const sources = researchSourcesForDestination(
    cityId,
    discoveryMeta,
    curated,
  );
  const discoveries = [];
  const rejected = [];
  const corroborated = [];
  const trailIds = [];
  const sourceResults = [];
  const trailAnchors = [];
  const existingNames = listExperiences(cityId).map((e) => e.name);

  // Discovery pass — primary city still weighted; all eligible cities get meaningful fetch depth (not city-locked to seeds).
  const fetchLimit = cityId === PRIMARY_VALIDATION_CITY_ID ? 6 : 5;
  const orderedSources = [
    ...sources.filter((s) =>
      /local_publication|community_discussion|restaurant_publication/.test(
        String(s.kind || ""),
      ),
    ),
    ...sources.filter(
      (s) =>
        !/local_publication|community_discussion|restaurant_publication/.test(
          String(s.kind || ""),
        ),
    ),
  ];
  const seenSrc = new Set();
  const fetchSources = [];
  for (const s of orderedSources) {
    if (seenSrc.has(s.id)) continue;
    seenSrc.add(s.id);
    fetchSources.push(s);
    if (fetchSources.length >= fetchLimit) break;
  }
  for (const src of fetchSources) {
    const fetched = await politeFetchText(src.url);
    sourceResults.push({
      sourceId: src.id,
      url: src.url,
      kind: src.kind,
      ok: fetched.ok === true,
      status: fetched.status || null,
      reason: fetched.reason || null,
    });
    if (!fetched.ok) continue;
    const titles = extractCandidateTitles(fetched.text, 8);
    for (const title of titles) {
      if (dedupeExperienceName(title, existingNames)) continue;
      const cand = await corroborateHtmlCandidate(
        title,
        { sourceId: src.id, url: src.url },
        politeFetchText,
      );
      cand.lifecycle = cand.rejected ? "rejected" : "discovered";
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
  }

  // Independent investigation seeds — Orlando depth model + multi-city seeds
  const citySeeds =
    cityId === PRIMARY_VALIDATION_CITY_ID
      ? ORLANDO_INVESTIGATION_SEEDS
      : CITY_INVESTIGATION_SEEDS[cityId] || [];
  for (const seed of citySeeds) {
    const row = await corroborateSeed(seed, politeFetchText);
    const exp = upsertExperience(cityId, row);
    if (exp.itineraryReady || exp.operationalFactsVerified) {
      corroborated.push(exp.id);
      for (const src of seed.sources || []) {
        const page = await politeFetchText(src.url);
        if (!page.ok) continue;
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

  // Investigate a bounded batch of pending / awaiting candidates (not only seeds)
  const pending = listExperiences(cityId)
    .filter(
      (e) =>
        !e.rejected &&
        !e.itineraryReady &&
        !e.operationalFactsVerified &&
        e.status !== "rejected",
    )
    .slice(0, cityId === PRIMARY_VALIDATION_CITY_ID ? 8 : 6);
  for (const cand of pending) {
    const wikiTitle = String(cand.name || "")
      .replace(/\s+/g, "_")
      .replace(/[^\w._()-]/g, "");
    if (!wikiTitle || wikiTitle.length < 4) continue;
    const wikiUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(wikiTitle)}`;
    const fetched = await politeFetchText(wikiUrl);
    sourceResults.push({
      sourceId: `wiki_probe_${cand.id || wikiTitle}`,
      url: wikiUrl,
      kind: "public_encyclopedia",
      ok: fetched.ok === true,
      status: fetched.status || null,
      reason: fetched.reason || null,
    });
    if (!fetched.ok) continue;
    const plain = fetched.text
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .toLowerCase();
    const tokens = String(cand.name)
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length > 2);
    const hit = tokens.length && tokens.every((t) => plain.includes(t));
    if (!hit) continue;
    // Encyclopedia name-match is corroboration signal only — never invent
    // itinerary_ready / operationalFactsVerified from Wikipedia alone.
    const updated = upsertExperience(cityId, {
      ...cand,
      status: "awaiting_corroboration",
      lifecycle: "awaiting_primary_source",
      operationalFactsVerified: false,
      sentimentVerified: false,
      itineraryReady: false,
      confidence: "encyclopedia_name_match_awaiting_primary",
      geoClass: cand.geoClass || cand.geo?.class || null,
      evidence: [
        ...(cand.evidence || []),
        {
          kind: "encyclopedia_name_match",
          sourceId: "wikipedia_pending_probe",
          url: wikiUrl,
          sourceKind: "public_encyclopedia",
          ok: true,
          atUtc: new Date().toISOString(),
          note: "Name appears on Wikipedia — not sufficient for itinerary_ready; needs primary tourism/official source",
        },
      ],
      note: "Encyclopedia name match only — awaiting primary tourism/official corroboration; not itinerary_ready",
    });
    corroborated.push(updated.id);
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
          if (!name) return null;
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
    autonomousQuestionsN: qgen.questions.length,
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
    mandate: "luxora_autonomous_destination_research_mandate_v1",
  };
}

export async function runLuxoraIntelligenceCycle({
  forceCityId = null,
} = {}) {
  ensureEnrollmentOnDisk();
  const eligible = researchEligibleCityIds();
  const statePath = path.join(INTELLIGENCE_ROOT, "worker_state.json");
  let workerPrev = {};
  try {
    if (fs.existsSync(statePath)) {
      workerPrev = JSON.parse(fs.readFileSync(statePath, "utf8"));
    }
  } catch {
    workerPrev = {};
  }

  const lastByCity = { ...(workerPrev.lastResearchByCity || {}) };
  const cityId =
    forceCityId && eligible.includes(forceCityId)
      ? forceCityId
      : pickNextCity(eligible, lastByCity);

  if (!cityId) {
    return { ok: false, reason: "no_eligible_destinations" };
  }

  const result = await researchCityOnce(cityId);
  lastByCity[cityId] = new Date().toISOString();

  const cycle = {
    schema: "luxora_intelligence_cycle_v1",
    atUtc: new Date().toISOString(),
    authorization: LUXORA_INTELLIGENCE_AUTH,
    sourcePolicy: SOURCE_POLICY,
    cityId,
    primaryValidationCityId: PRIMARY_VALIDATION_CITY_ID,
    ...result,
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
    const { persistPlacesOverlay } = await import("./knowledge_bridge.mjs");
    const pub = persistPlacesOverlay();
    overlayPublish = {
      placeCount: pub.overlay?.placeCount ?? 0,
      atUtc: pub.overlay?.atUtc || null,
    };
  } catch {
    /* overlay optional */
  }

  // Photography inventory + limited Unsplash discovery (authorized API only).
  let photographyPass = null;
  try {
    const { runPhotographyPass } = await import("./photography_intelligence.mjs");
    photographyPass = await runPhotographyPass({
      cityId,
      discoveryLimit: 3,
    });
  } catch (e) {
    photographyPass = {
      ok: false,
      reason: e instanceof Error ? e.message : String(e),
    };
  }

  cycle.geoResolution = geoResolution;
  cycle.overlayPublish = overlayPublish;
  cycle.photographyPass = photographyPass;
  recordCycle(cycle);

  writeJson(statePath, {
    schema: "luxora_intelligence_worker_state_v1",
    running: true,
    lastCycleAtUtc: cycle.atUtc,
    lastCityId: cityId,
    lastResearchByCity: lastByCity,
    cyclesTotal: (workerPrev.cyclesTotal || 0) + 1,
    intervalMs: workerPrev.intervalMs || DEFAULT_INTERVAL_MS,
    authorization: LUXORA_INTELLIGENCE_AUTH,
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
    authorization: LUXORA_INTELLIGENCE_AUTH,
  };
  let timer = null;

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
      writeJson(path.join(INTELLIGENCE_ROOT, "worker_state.json"), {
        ...state,
      });
      return { ok: false, reason: "yield_busy" };
    }
    try {
      const result = await runLuxoraIntelligenceCycle();
      state.cyclesTotal += 1;
      state.lastCycleAtUtc = new Date().toISOString();
      state.nextDueAtUtc = new Date(Date.now() + intervalMs).toISOString();
      state.lastError = result.ok ? null : result.reason || null;
      writeJson(path.join(INTELLIGENCE_ROOT, "worker_state.json"), {
        ...state,
        lastCityId: result.cycle?.cityId,
      });
      return result;
    } catch (e) {
      state.lastError = String(e?.message || e);
      state.nextDueAtUtc = new Date(Date.now() + intervalMs).toISOString();
      writeJson(path.join(INTELLIGENCE_ROOT, "worker_state.json"), state);
      return { ok: false, error: state.lastError };
    }
  }

  function schedule() {
    ensureEnrollmentOnDisk();
    state.running = true;
    state.nextDueAtUtc = new Date(Date.now() + 12_000).toISOString();
    writeJson(path.join(INTELLIGENCE_ROOT, "worker_state.json"), state);
    setTimeout(() => {
      runOnce(true).catch(() => {});
    }, 12_000);
    if (timer) clearInterval(timer);
    timer = setInterval(() => {
      runOnce(false).catch(() => {});
    }, 60_000);
  }

  function stop() {
    state.running = false;
    if (timer) clearInterval(timer);
    timer = null;
    writeJson(path.join(INTELLIGENCE_ROOT, "worker_state.json"), state);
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
