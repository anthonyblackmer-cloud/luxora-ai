/**
 * Actionable destination enrichment — prioritize verified traveler facts
 * over discovering additional place names.
 *
 * Unknown stays unknown. Never fabricate hours, prices, or status.
 */
import { listExperiences } from "./knowledge_store.mjs";

/** Category → fields that matter for customer recommendations. */
export const ACTIONABLE_FIELDS_BY_CATEGORY = {
  restaurant: [
    "operatingStatus",
    "hours",
    "priceBand",
    "cuisine",
    "dietary",
    "reservationRequired",
    "parkingOrTransit",
    "atmosphere",
    "familySuitability",
    "recommendOrAvoid",
  ],
  cafe: [
    "operatingStatus",
    "hours",
    "priceBand",
    "cuisine",
    "dietary",
    "parkingOrTransit",
    "atmosphere",
  ],
  attraction: [
    "operatingStatus",
    "hours",
    "admissionCost",
    "typicalDurationHours",
    "accessibility",
    "parkingOrTransit",
    "familySuitability",
    "seasonalNotes",
    "recommendOrAvoid",
  ],
  museum_culture: [
    "operatingStatus",
    "hours",
    "admissionCost",
    "typicalDurationHours",
    "accessibility",
    "parkingOrTransit",
    "atmosphere",
  ],
  springs_parks_trails: [
    "operatingStatus",
    "hours",
    "admissionCost",
    "typicalDurationHours",
    "parkingOrTransit",
    "seasonalNotes",
    "familySuitability",
    "recommendOrAvoid",
  ],
  hidden_gem: [
    "operatingStatus",
    "hours",
    "priceBand",
    "atmosphere",
    "parkingOrTransit",
    "recommendOrAvoid",
  ],
  default: [
    "operatingStatus",
    "hours",
    "admissionCost",
    "priceBand",
    "typicalDurationHours",
    "parkingOrTransit",
    "accessibility",
    "familySuitability",
    "atmosphere",
    "recommendOrAvoid",
  ],
};

function catKey(e) {
  const c = String(e.category || e.profile?.category || "").toLowerCase();
  if (/restaurant|dining|food/.test(c)) return "restaurant";
  if (/cafe|coffee|bakery/.test(c)) return "cafe";
  if (/museum|culture|gallery|art/.test(c)) return "museum_culture";
  if (/spring|park|trail|outdoor|nature/.test(c)) return "springs_parks_trails";
  if (/hidden|gem|local/.test(c)) return "hidden_gem";
  if (/attraction|theme|entertainment/.test(c)) return "attraction";
  return "default";
}

/**
 * Enrichment must target real traveler venues — not crawl debris, nav labels,
 * census rows, or template placeholders. Unknown stays unknown; we only skip
 * non-destinations so cycles spend on useful existing places.
 */
export function isActionableEnrichmentCandidate(experience) {
  const name = String(experience?.name || "").trim();
  if (!name || name.length < 3) return false;
  if (/^\{\{/.test(name) || /\}\}/.test(name)) return false;
  if (/^_data_|^%7b|null|undefined/i.test(name)) return false;
  if (/^\d{4}\s+census$/i.test(name)) return false;
  if (
    /^(about|home|menu|search|contact|privacy|terms|breaking news|newsroom|press|careers|login|sign in|subscribe|newsletter)$/i.test(
      name,
    )
  ) {
    return false;
  }
  if (
    /^(arts?\s*(&amp;|&|\+|and)\s*culture|arts?\s*(&amp;|&|\+|and)\s*entertainment|be social with us|best travel rewards|aquatic communities)$/i.test(
      name,
    )
  ) {
    return false;
  }
  if (/aarp members|%\s*off\b|enjoy\s+\d+%/i.test(name)) return false;
  if (/&amp;/.test(name) && /culture|entertainment|news/i.test(name)) return false;
  // Category/nav aggregates — not a single bookable place
  if (
    /^(family[- ]friendly restaurants|banquets?\s*&\s*events|chicken dinners|restaurants|hotels|things to do|top attractions)$/i.test(
      name,
    )
  ) {
    return false;
  }
  const cat = String(experience?.category || "").toLowerCase();
  if (cat === "discovery_candidate" && experience?.itineraryReady !== true) {
    return false;
  }
  return true;
}

function normalizePlaceName(name) {
  return String(name || "")
    .toLowerCase()
    .replace(/&amp;/g, "&")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function fieldPresent(e, field) {
  const ops = e.operations || e.practical || e.actionableFacts || {};
  const enrich = e.enrichment || {};
  switch (field) {
    case "operatingStatus": {
      const s = ops.operatingStatus || enrich.operatingStatus || e.operatingStatus;
      return s != null && String(s).trim() !== "" && String(s).toLowerCase() !== "unknown";
    }
    case "hours":
      return Boolean(ops.hours || ops.openingHours || enrich.hours || e.hours);
    case "admissionCost":
      return (
        ops.admissionCost != null ||
        ops.admission != null ||
        enrich.admissionCost != null ||
        (ops.costBand != null && ops.costBand !== "unknown")
      );
    case "priceBand":
      return Boolean(ops.costBand || ops.priceBand || enrich.priceBand || e.practical?.costBand);
    case "cuisine":
      return Boolean(ops.cuisine || enrich.cuisine || e.cuisine || e.profile?.cuisine);
    case "dietary":
      return Boolean(ops.dietary || enrich.dietary || e.dietary);
    case "accessibility":
      return Boolean(ops.accessibility || enrich.accessibility);
    case "parkingOrTransit":
      return Boolean(
        ops.parking ||
          ops.transit ||
          ops.parkingOrTransit ||
          enrich.parking ||
          enrich.transit,
      );
    case "reservationRequired":
      return ops.reservationRequired != null || enrich.reservationRequired != null;
    case "typicalDurationHours":
      return (
        ops.typicalDurationHours != null ||
        e.practical?.typicalDurationHours != null ||
        enrich.typicalDurationHours != null
      );
    case "familySuitability":
      return Boolean(ops.familySuitability || enrich.familySuitability || e.familySuitability);
    case "atmosphere":
      return Boolean(
        ops.atmosphere ||
          enrich.atmosphere ||
          e.distinguishingCharacteristics ||
          e.whySpecial,
      );
    case "seasonalNotes":
      return Boolean(ops.seasonalNotes || enrich.seasonalNotes);
    case "recommendOrAvoid":
      return Boolean(
        ops.recommendFor ||
          ops.avoidWhen ||
          enrich.recommendOrAvoid ||
          e.recommendOrAvoid,
      );
    default:
      return false;
  }
}

/**
 * Score how incomplete actionable intelligence is for a verified/ready place.
 */
export function enrichmentDeficiency(experience) {
  const fields = ACTIONABLE_FIELDS_BY_CATEGORY[catKey(experience)] || ACTIONABLE_FIELDS_BY_CATEGORY.default;
  const missing = [];
  const present = [];
  for (const f of fields) {
    if (fieldPresent(experience, f)) present.push(f);
    else missing.push(f);
  }
  return {
    experienceId: experience.id || experience.experienceId || null,
    name: experience.name || null,
    category: catKey(experience),
    fieldsApplicable: fields,
    present,
    missing,
    completeness: fields.length ? present.length / fields.length : 0,
    deficiencyScore: missing.length,
  };
}

/**
 * Rank verified destinations that need actionable enrichment (not new names).
 */
export function rankEnrichmentTargets(cityId, { limit = 25 } = {}) {
  const raw = listExperiences(cityId).filter(
    (e) =>
      e &&
      (e.itineraryReady === true ||
        e.operationalFactsVerified === true ||
        e.lifecycle === "itinerary_eligible" ||
        e.confidence === "itinerary_ready"),
  );
  const skippedNonDestination = raw.filter((e) => !isActionableEnrichmentCandidate(e));
  // Dedupe by normalized name — keep the richer row (more present fields).
  const byName = new Map();
  for (const e of raw.filter(isActionableEnrichmentCandidate)) {
    const key = normalizePlaceName(e.name);
    if (!key) continue;
    const prev = byName.get(key);
    if (!prev) {
      byName.set(key, e);
      continue;
    }
    const a = enrichmentDeficiency(prev).present.length;
    const b = enrichmentDeficiency(e).present.length;
    if (b > a) byName.set(key, e);
  }
  const experiences = [...byName.values()];
  const ranked = experiences
    .map((e) => enrichmentDeficiency(e))
    .filter((d) => d.deficiencyScore > 0)
    .sort((a, b) => b.deficiencyScore - a.deficiencyScore || a.completeness - b.completeness);
  return {
    schema: "luxora_actionable_enrichment_rank_v1",
    cityId,
    atUtc: new Date().toISOString(),
    verifiedOrReadyN: experiences.length,
    skippedNonDestinationN: skippedNonDestination.length,
    duplicateNamesCollapsedN: Math.max(0, raw.length - skippedNonDestination.length - experiences.length),
    needingEnrichmentN: ranked.length,
    meanCompleteness:
      experiences.length === 0
        ? null
        : experiences.reduce((s, e) => s + enrichmentDeficiency(e).completeness, 0) /
          experiences.length,
    top: ranked.slice(0, limit),
  };
}

/**
 * Deficiency-driven research questions for actionable fields.
 */
export function enrichmentResearchQuestions(cityId, cityName, { limit = 8 } = {}) {
  const rank = rankEnrichmentTargets(cityId, { limit: 40 });
  const questions = [];
  for (const t of rank.top.slice(0, limit)) {
    const focus = t.missing.slice(0, 4).join(", ");
    questions.push({
      question: `For verified destination "${t.name}" in ${cityName}, what are the current ${focus}? Record only facts supported by primary or official sources; leave unknown if not found.`,
      category: t.category,
      priority: 1,
      status: "open",
      origin: "actionable_enrichment_deficiency",
      generationKind: "self_generated",
      enrichment: {
        experienceId: t.experienceId,
        missingFields: t.missing,
        presentFields: t.present,
      },
      methodHint: "enrich_existing_destination",
    });
  }
  return { rank, questions };
}

/**
 * City-level completeness snapshot for founder reports.
 */
export function cityActionableCompleteness(cityId) {
  const rank = rankEnrichmentTargets(cityId, { limit: 500 });
  const fieldHits = {};
  const fieldMiss = {};
  for (const t of rank.top) {
    for (const f of t.present) fieldHits[f] = (fieldHits[f] || 0) + 1;
    for (const f of t.missing) fieldMiss[f] = (fieldMiss[f] || 0) + 1;
  }
  // include fully complete places in hits (same venue filter as rank)
  const all = listExperiences(cityId).filter(
    (e) =>
      isActionableEnrichmentCandidate(e) &&
      (e.itineraryReady === true ||
        e.operationalFactsVerified === true ||
        e.lifecycle === "itinerary_eligible"),
  );
  let completeN = 0;
  for (const e of all) {
    const d = enrichmentDeficiency(e);
    if (d.deficiencyScore === 0) {
      completeN += 1;
      for (const f of d.present) fieldHits[f] = (fieldHits[f] || 0) + 1;
    }
  }
  return {
    schema: "luxora_actionable_completeness_v1",
    cityId,
    atUtc: new Date().toISOString(),
    verifiedOrReadyN: all.length,
    fullyActionableCompleteN: completeN,
    needingEnrichmentN: rank.needingEnrichmentN,
    meanCompleteness: rank.meanCompleteness,
    fieldPresentCounts: fieldHits,
    fieldMissingCounts: fieldMiss,
  };
}
