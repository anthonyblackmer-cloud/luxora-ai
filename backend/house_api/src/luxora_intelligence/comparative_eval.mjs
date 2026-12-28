/**
 * Fair comparative evaluation — identical criteria for catalog baseline vs intelligence.
 * No artificial advantage for discovery architecture (e.g. "outside catalog" is not a win criterion).
 */
import {
  generateOptionAB,
  generateCatalogBaseline,
} from "./itinerary_engine.mjs";
import { validateOptionBundle, validateItinerary } from "./itinerary_validator.mjs";
import { writeJson, INTELLIGENCE_ROOT } from "./knowledge_store.mjs";
import path from "node:path";

/** Expansion batch (unseen vs prior activation) — do not tune to HOLDOUT answers. */
export const EVAL_SCENARIOS_EXPANSION_V2 = [
  {
    id: "E21",
    name: "Wheelchair-accessible culture half-day",
    profile: {
      travelerTypes: ["adults", "culture"],
      priorities: ["culture", "accessibility", "short_visits"],
      avoidThemeParks: true,
      preferLocal: true,
      halfDayOnly: true,
      accessibilityNeeded: true,
    },
  },
  {
    id: "E22",
    name: "Strict $ budget family no parks",
    profile: {
      travelerTypes: ["families"],
      priorities: ["free_inexpensive", "preferLocal"],
      avoidThemeParks: true,
      preferLocal: true,
      budget: "low",
    },
  },
  {
    id: "E23",
    name: "Two-park thrill weekend",
    profile: {
      travelerTypes: ["thrill_seekers", "theme_parks"],
      priorities: ["theme_parks", "thrill"],
    },
  },
  {
    id: "E24",
    name: "Vegan foodie evening",
    profile: {
      travelerTypes: ["foodie", "couples"],
      priorities: ["foodie", "dietary", "evening"],
      avoidThemeParks: true,
      preferLocal: true,
      dietary: ["vegan"],
    },
  },
  {
    id: "E25",
    name: "Rain + toddler indoor only",
    profile: {
      travelerTypes: ["families_with_toddlers"],
      priorities: ["families_with_toddlers", "rainy_day"],
      rainLikely: true,
      avoidThemeParks: true,
      preferLocal: true,
    },
  },
  {
    id: "E26",
    name: "No-car Winter Park corridor",
    profile: {
      travelerTypes: ["couples"],
      priorities: ["preferLocal", "short_visits"],
      preferLocal: true,
      avoidThemeParks: true,
      noCar: true,
      halfDayOnly: true,
    },
  },
  {
    id: "E27",
    name: "Exclude I-Drive tourist strip",
    profile: {
      travelerTypes: ["couples", "locals_vibe"],
      priorities: ["preferLocal", "foodie"],
      preferLocal: true,
      avoidThemeParks: true,
      exclusions: ["international_drive"],
    },
  },
  {
    id: "E28",
    name: "Hot afternoon water + evening quiet",
    profile: {
      travelerTypes: ["families", "outdoors"],
      priorities: ["summer_heat", "outdoors", "evening"],
      preferLocal: true,
    },
  },
];

export const EVAL_SCENARIOS = [
  {
    id: "S01",
    name: "First-timers family theme parks",
    profile: {
      travelerTypes: ["families", "first_timers", "theme_parks"],
      priorities: ["theme_parks", "convenience"],
    },
  },
  {
    id: "S02",
    name: "Couples avoid parks prefer local",
    profile: {
      travelerTypes: ["couples"],
      priorities: ["preferLocal", "quiet", "foodie"],
      avoidThemeParks: true,
      preferLocal: true,
    },
  },
  {
    id: "S03",
    name: "Rainy day culture",
    profile: {
      travelerTypes: ["adults", "culture"],
      priorities: ["rainy_day", "culture"],
      rainLikely: true,
      avoidThemeParks: true,
      preferLocal: true,
    },
  },
  {
    id: "S04",
    name: "Outdoors summer heat",
    profile: {
      travelerTypes: ["families", "outdoors", "active"],
      priorities: ["summer_heat", "outdoors"],
      preferLocal: true,
    },
  },
  {
    id: "S05",
    name: "Foodie local markets",
    profile: {
      travelerTypes: ["foodie", "locals_vibe"],
      priorities: ["foodie", "preferLocal"],
      avoidThemeParks: true,
      preferLocal: true,
    },
  },
  {
    id: "S06",
    name: "Photography gardens",
    profile: {
      travelerTypes: ["couples", "photography"],
      priorities: ["photography", "low_crowd", "nature"],
      avoidThemeParks: true,
      preferLocal: true,
    },
  },
  {
    id: "S07",
    name: "Thrill seekers parks",
    profile: {
      travelerTypes: ["thrill_seekers", "theme_parks"],
      priorities: ["theme_parks"],
    },
  },
  {
    id: "S08",
    name: "Toddlers low intensity",
    profile: {
      travelerTypes: ["families_with_toddlers", "low_crowd"],
      priorities: ["families_with_toddlers", "nature"],
      preferLocal: true,
    },
  },
  {
    id: "S09",
    name: "Brunch day trip unique",
    profile: {
      travelerTypes: ["families", "unique_local", "brunch"],
      priorities: ["unique_local", "brunch"],
      preferLocal: true,
      avoidThemeParks: true,
    },
  },
  {
    id: "S10",
    name: "Evening Winter Garden",
    profile: {
      travelerTypes: ["couples", "evening", "foodie"],
      priorities: ["evening", "foodie"],
      preferLocal: true,
      avoidThemeParks: true,
    },
  },
  {
    id: "S11",
    name: "Museum hop rain",
    profile: {
      travelerTypes: ["culture", "couples"],
      priorities: ["culture", "rainy_day"],
      rainLikely: true,
      avoidThemeParks: true,
      preferLocal: true,
    },
  },
  {
    id: "S12",
    name: "Mixed — one park one local",
    profile: {
      travelerTypes: ["families", "first_timers"],
      priorities: ["theme_parks", "preferLocal"],
      preferLocal: true,
    },
  },
  {
    id: "S13",
    name: "No rental car constraint note",
    profile: {
      travelerTypes: ["couples"],
      priorities: ["preferLocal"],
      preferLocal: true,
      avoidThemeParks: true,
      noCar: true,
    },
  },
  {
    id: "S14",
    name: "Short visit photography",
    profile: {
      travelerTypes: ["photography", "short_visits"],
      priorities: ["photography", "short_visits"],
      preferLocal: true,
      avoidThemeParks: true,
    },
  },
  {
    id: "S15",
    name: "Active springs morning",
    profile: {
      travelerTypes: ["active", "outdoors"],
      priorities: ["outdoors", "summer_heat"],
      preferLocal: true,
    },
  },
  {
    id: "S16",
    name: "Adults culture no parks",
    profile: {
      travelerTypes: ["adults", "culture"],
      priorities: ["culture"],
      avoidThemeParks: true,
      preferLocal: true,
    },
  },
  {
    id: "S17",
    name: "Family convenience parks",
    profile: {
      travelerTypes: ["families", "convenience"],
      priorities: ["convenience", "theme_parks"],
    },
  },
  {
    id: "S18",
    name: "Quiet nature couples",
    profile: {
      travelerTypes: ["couples", "nature", "low_crowd"],
      priorities: ["nature", "low_crowd"],
      avoidThemeParks: true,
      preferLocal: true,
    },
  },
  {
    id: "S19",
    name: "Rain + foodie",
    profile: {
      travelerTypes: ["foodie"],
      priorities: ["foodie", "rainy_day"],
      rainLikely: true,
      avoidThemeParks: true,
      preferLocal: true,
    },
  },
  {
    id: "S20",
    name: "Local secrets first-timer curiosity",
    profile: {
      travelerTypes: ["first_timers", "unique_local"],
      priorities: ["unique_local", "preferLocal"],
      preferLocal: true,
      avoidThemeParks: true,
    },
  },
];

/** Holdout scenarios — not used to tune; verify generalization. */
export const HOLDOUT_SCENARIOS = [
  {
    id: "H01",
    name: "Budget couples downtown only",
    profile: {
      travelerTypes: ["couples"],
      priorities: ["preferLocal", "short_visits"],
      avoidThemeParks: true,
      preferLocal: true,
      budget: "low",
      halfDayOnly: true,
    },
  },
  {
    id: "H02",
    name: "Multi-gen family mixed energy",
    profile: {
      travelerTypes: ["families", "families_with_toddlers", "adults"],
      priorities: ["theme_parks", "nature", "convenience"],
      preferLocal: true,
    },
  },
  {
    id: "H03",
    name: "Solo culture rainy weekend",
    profile: {
      travelerTypes: ["adults", "culture"],
      priorities: ["culture", "rainy_day", "museums"],
      rainLikely: true,
      avoidThemeParks: true,
      noCar: true,
    },
  },
  {
    id: "H04",
    name: "Day-trip coastal curiosity",
    profile: {
      travelerTypes: ["couples", "photography"],
      priorities: ["photography", "unique_local"],
      preferLocal: true,
      wantDayTrip: true,
      avoidThemeParks: true,
    },
  },
  {
    id: "H05",
    name: "Park-only weekend no local ask",
    profile: {
      travelerTypes: ["families", "theme_parks", "first_timers"],
      priorities: ["theme_parks", "convenience"],
    },
  },
];

const PARK_RE =
  /disney|universal|magic kingdom|epcot|islands of adventure|seaworld/i;

function flattenItems(itinerary) {
  return (itinerary?.days || []).flatMap((d) => d.items || []);
}

function tagOverlap(item, profile) {
  const likes = new Set(
    [...(profile.priorities || []), ...(profile.travelerTypes || [])].map((x) =>
      String(x).toLowerCase(),
    ),
  );
  let hits = 0;
  for (const t of item.bestFor || []) {
    if (likes.has(String(t).toLowerCase())) hits += 1;
  }
  return hits;
}

/**
 * Identical category scorer for any itinerary (baseline or intelligence option).
 * Does NOT award points for outside-catalog / discovery architecture.
 */
export function scoreItineraryCategories(itinerary, profile, validation, { latencyMs = 0 } = {}) {
  const items = flattenItems(itinerary);
  const categories = {};

  // 1) Preference fit (0–10)
  let pref = 5;
  if (validation?.ok) pref += 1;
  const parkHits = items.filter((i) => PARK_RE.test(i.name || "")).length;
  if (profile.avoidThemeParks) {
    pref += parkHits === 0 ? 3 : -5;
  } else if (
    [...(profile.priorities || []), ...(profile.travelerTypes || [])].some((t) =>
      /theme_park/.test(String(t)),
    )
  ) {
    pref += parkHits > 0 ? 2 : 0;
  }
  const overlaps = items.reduce((s, i) => s + tagOverlap(i, profile), 0);
  pref += Math.min(3, overlaps);
  categories.preference_fit = Math.max(0, Math.min(10, pref));

  // 2) Validation (0 or 10)
  categories.validation = validation?.ok ? 10 : 0;
  categories.validation_failures = validation?.failures || [];
  categories.validation_warnings = validation?.warnings || [];

  // 3) Geographic efficiency (0–10)
  const geoClasses = items.map((i) => i.geoClass).filter(Boolean);
  const extended = geoClasses.filter((g) => g === "extended_day_trip").length;
  const regional = geoClasses.filter((g) => g === "regional_excursion").length;
  let geo = 7;
  if (extended >= 2) geo -= 4;
  if (extended >= 1 && parkHits >= 1) geo -= 3;
  if (regional >= 2 && items.length <= 3) geo -= 2;
  if (new Set(geoClasses).size >= 2 && items.length >= 3) geo += 1;
  categories.geographic_efficiency = Math.max(0, Math.min(10, geo));

  // 4) Budget (0–10)
  let budget = 7;
  if (profile.budget === "low") {
    const high = items.filter((i) => /high/.test(i.practical?.costBand || "")).length;
    budget = high === 0 ? 9 : Math.max(2, 9 - high * 3);
  }
  categories.budget = budget;

  // 5) Recommendation quality (0–10) — rationale, diversity, rain cover
  let qual = 4;
  const withWhy = items.filter((i) => i.whySelected || i.why).length;
  qual += items.length ? Math.round((withWhy / items.length) * 3) : 0;
  const names = new Set(items.map((i) => i.name));
  if (names.size === items.length && items.length >= 2) qual += 2;
  if (profile.rainLikely) {
    const rainOk = items.some((i) => i.practical?.rainFriendly === true);
    qual += rainOk ? 2 : -2;
  }
  categories.recommendation_quality = Math.max(0, Math.min(10, qual));

  // 6) Factual support (0–10) — fair: catalog-established OR operationally verified
  let facts = 0;
  for (const i of items) {
    if (i.operationalFactsVerified || i.catalogEstablished) facts += 1;
  }
  categories.factual_support = items.length
    ? Math.round((facts / items.length) * 10)
    : 0;

  // Sentiment honesty: do not reward unverified popularity claims
  const sentimentOverclaim = items.filter(
    (i) => i.sentimentVerified === false && /beloved|best|must.?see|locals love/i.test(i.whySelected || ""),
  ).length;
  categories.sentiment_honesty = Math.max(0, 10 - sentimentOverclaim * 2);

  const total =
    categories.preference_fit +
    categories.validation +
    categories.geographic_efficiency +
    categories.budget +
    categories.recommendation_quality +
    categories.factual_support +
    categories.sentiment_honesty;

  return {
    categories,
    total,
    maxTotal: 70,
    latencyMs,
    itemCount: items.length,
    itemNames: items.map((i) => i.name),
  };
}

function pickPreferredIntelligenceOption(bundle, bundleVal, profile) {
  // Always prefer a validating option; never pick a failing option over a passing one.
  const aVal = validateItinerary(bundle.optionA, { profile });
  const bVal = validateItinerary(bundle.optionB, { profile });
  const aScore = scoreItineraryCategories(bundle.optionA, profile, aVal);
  const bScore = scoreItineraryCategories(bundle.optionB, profile, bVal);
  if (aVal.ok && !bVal.ok)
    return { option: bundle.optionA, validation: aVal, score: aScore, picked: "A" };
  if (bVal.ok && !aVal.ok)
    return { option: bundle.optionB, validation: bVal, score: bScore, picked: "B" };
  if (aVal.ok && bVal.ok) {
    const wantsParkProfile = [...(profile.priorities || []), ...(profile.travelerTypes || [])].some(
      (t) => /theme_park|thrill|first_timer/i.test(String(t)),
    );
    const parkRe = /magic kingdom|islands of adventure|epcot|hollywood|animal kingdom|universal/i;
    const aHasPark = flattenItems(bundle.optionA).some((i) => parkRe.test(i.name || ""));
    const bHasPark = flattenItems(bundle.optionB).some((i) => parkRe.test(i.name || ""));
    // Never prefer a park-free itinerary for explicit park/thrill profiles when the other option has parks
    if (wantsParkProfile && aHasPark && !bHasPark && !profile.avoidThemeParks) {
      return { option: bundle.optionA, validation: aVal, score: aScore, picked: "A" };
    }
    if (wantsParkProfile && bHasPark && !aHasPark && !profile.avoidThemeParks) {
      return { option: bundle.optionB, validation: bVal, score: bScore, picked: "B" };
    }
    if (bScore.total > aScore.total)
      return { option: bundle.optionB, validation: bVal, score: bScore, picked: "B" };
    if (aScore.total > bScore.total)
      return { option: bundle.optionA, validation: aVal, score: aScore, picked: "A" };
    // Soft preference only on true score ties — still profile-aware, not architecture-biased
    if (profile.preferLocal || profile.avoidThemeParks)
      return { option: bundle.optionB, validation: bVal, score: bScore, picked: "B" };
    if (wantsParkProfile) {
      return { option: bundle.optionA, validation: aVal, score: aScore, picked: "A" };
    }
    return { option: bundle.optionA, validation: aVal, score: aScore, picked: "A" };
  }
  // Both invalid — still report higher score but winner logic will not claim improvement
  if (bScore.total >= aScore.total)
    return { option: bundle.optionB, validation: bVal, score: bScore, picked: "B" };
  return { option: bundle.optionA, validation: aVal, score: aScore, picked: "A" };
}

function evaluateScenario(sc, cityId) {
  const t0 = Date.now();
  const baselineBundle = generateCatalogBaseline(cityId, sc.profile, { days: 2 });
  const baselineLatency = Date.now() - t0;
  const baselineVal = validateItinerary(baselineBundle.itinerary, {
    profile: sc.profile,
  });
  const baselineScore = scoreItineraryCategories(
    baselineBundle.itinerary,
    sc.profile,
    baselineVal,
    { latencyMs: baselineLatency },
  );

  const t1 = Date.now();
  const intelBundle = generateOptionAB(cityId, sc.profile, { days: 2 });
  const intelLatency = Date.now() - t1;
  const bundleVal = validateOptionBundle(intelBundle, sc.profile);
  const preferred = pickPreferredIntelligenceOption(
    intelBundle,
    bundleVal,
    sc.profile,
  );
  preferred.score.latencyMs = intelLatency;

  let winner = "tie";
  if (preferred.score.total > baselineScore.total + 2) winner = "intelligence";
  else if (baselineScore.total > preferred.score.total + 2) winner = "baseline";

  return {
    scenarioId: sc.id,
    name: sc.name,
    profile: sc.profile,
    originalLuxoraBaseline: {
      label: baselineBundle.itinerary.label,
      days: baselineBundle.itinerary.days,
      validation: baselineVal,
      scores: baselineScore,
      latencyMs: baselineLatency,
    },
    intelligence: {
      optionA: intelBundle.optionA,
      optionB: intelBundle.optionB,
      preferredOption: preferred.picked,
      preferredDays: preferred.option.days,
      bundleValidation: bundleVal,
      preferredValidation: preferred.validation,
      scores: preferred.score,
      latencyMs: intelLatency,
      discoveryIdsUsed:
        intelBundle.distinctiveness?.discoveryExperienceIdsUsed || [],
    },
    identicalCriteria: [
      "preference_fit",
      "validation",
      "geographic_efficiency",
      "budget",
      "recommendation_quality",
      "factual_support",
      "sentiment_honesty",
    ],
    winner,
    margin: preferred.score.total - baselineScore.total,
    operatingCosts: {
      paidApis: false,
      additionalSpending: false,
      note: "House CPU/network only",
    },
  };
}

export function runComparativeEvaluation(cityId = "orlando") {
  const rows = [];
  let intelWins = 0;
  let baselineWins = 0;
  let ties = 0;

  for (const sc of EVAL_SCENARIOS) {
    const row = evaluateScenario(sc, cityId);
    if (row.winner === "intelligence") intelWins += 1;
    else if (row.winner === "baseline") baselineWins += 1;
    else ties += 1;
    rows.push(row);
  }

  const holdout = [];
  let holdoutIntel = 0;
  let holdoutBase = 0;
  let holdoutTies = 0;
  for (const sc of HOLDOUT_SCENARIOS) {
    const row = evaluateScenario(sc, cityId);
    if (row.winner === "intelligence") holdoutIntel += 1;
    else if (row.winner === "baseline") holdoutBase += 1;
    else holdoutTies += 1;
    holdout.push(row);
  }

  const expansion = [];
  let expIntel = 0;
  let expBase = 0;
  let expTies = 0;
  for (const sc of EVAL_SCENARIOS_EXPANSION_V2) {
    const row = evaluateScenario(sc, cityId);
    if (row.winner === "intelligence") expIntel += 1;
    else if (row.winner === "baseline") expBase += 1;
    else expTies += 1;
    expansion.push(row);
  }

  const priorBiasNote = {
    priorReportedScore: "20-0",
    rootCause: [
      "Baseline was hard-coded Magic Kingdom + Universal + I-Drive for every scenario",
      "Baseline therefore failed avoidThemeParks validation on most scenarios",
      "scoreBundle awarded intelligence-only bonuses (preferLocal, park-avoid baseline fail, rain) unavailable to baseline",
      "Option A was permanently park-forward and exempted from avoidThemeParks in bundle validation",
    ],
    remediation:
      "Fair catalog baseline that respects preferences; identical category scores; adaptive Option A/B; both options validated under the real profile",
  };

  const report = {
    schema: "luxora_intelligence_comparative_eval_v2_fair",
    atUtc: new Date().toISOString(),
    cityId,
    scenarioCount: EVAL_SCENARIOS.length,
    intelligenceWins: intelWins,
    baselineWins,
    ties,
    holdout: {
      scenarioCount: HOLDOUT_SCENARIOS.length,
      intelligenceWins: holdoutIntel,
      baselineWins: holdoutBase,
      ties: holdoutTies,
      rows: holdout,
      note: "Holdout not used for tuning.",
    },
    expansionV2: {
      scenarioCount: EVAL_SCENARIOS_EXPANSION_V2.length,
      intelligenceWins: expIntel,
      baselineWins: expBase,
      ties: expTies,
      rows: expansion,
      note: "Unseen customer-style questions; not mixed into core S01–S20 totals.",
    },
    // Strict bar: clear core win majority, not arithmetic on sparse holdout wins + ties.
    meaningfulImprovement:
      intelWins >= 8 &&
      intelWins > baselineWins + 3 &&
      intelWins > ties / 2 &&
      holdoutIntel >= holdoutBase,
    priorBiasNote,
    rows,
    rejectedCandidatesReconcile: null, // filled by caller / audit script
    note: "Identical criteria for both engines. Discovery volume and outside-catalog flags are not win criteria. Superiority requires meaningfulImprovement evidence.",
    productionCutover: false,
  };

  writeJson(
    path.join(INTELLIGENCE_ROOT, "evaluations", "orlando_20_scenario_latest.json"),
    report,
  );
  writeJson(
    path.join(INTELLIGENCE_ROOT, "evaluations", "orlando_fair_eval_audit_latest.json"),
    report,
  );
  return report;
}
