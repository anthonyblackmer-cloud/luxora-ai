/**
 * Independent research question generation from knowledge deficiencies.
 * Examples in the founder mandate are illustrative — not a fixed forever list.
 */
import { geographicResearchPriorities } from "./geographic_taxonomy.mjs";
import { EXPERIENCE_CATEGORIES } from "./experience_profile.mjs";
import { seedResearchQuestions } from "./allowlisted_sources.mjs";
import { loadLearnedRegions } from "./knowledge_store.mjs";
import { inventoryDeficiencies } from "./knowledge_maintenance.mjs";
import { enrichmentResearchQuestions } from "./actionable_enrichment.mjs";

const CATEGORY_COVERAGE_TARGETS = [
  "restaurant",
  "hidden_gem",
  "museum_culture",
  "springs_parks_trails",
  "farmers_market",
  "rainy_day",
  "romantic",
  "family_entertainment",
  "free_inexpensive",
  "day_trip",
];

export function generateAutonomousQuestions(cityId, cityName, experiences = []) {
  const questions = [];
  const byCat = {};
  const byLifecycle = {};
  for (const e of experiences) {
    const c = e.category || e.profile?.category || "unknown";
    byCat[c] = (byCat[c] || 0) + 1;
    const life = e.lifecycle || e.status || "discovered";
    byLifecycle[life] = (byLifecycle[life] || 0) + 1;
  }

  const awaitingN = experiences.filter(
    (e) =>
      !e.rejected &&
      !e.itineraryReady &&
      !e.operationalFactsVerified &&
      (/await|discovered|investigated/i.test(String(e.status || e.lifecycle || "")) ||
        e.status === "awaiting_corroboration"),
  ).length;
  const readyN = experiences.filter(
    (e) => e.itineraryReady || e.operationalFactsVerified,
  ).length;
  // Finish corroboration + fact enrichment before expanding question catalogs.
  const backlogMode = awaitingN > Math.max(50, readyN * 2);

  // PRIMARY: enrich existing verified destinations with actionable traveler facts
  try {
    const enrich = enrichmentResearchQuestions(cityId, cityName, { limit: 8 });
    for (const q of enrich.questions) {
      questions.push({ ...q, priority: 1 });
    }
  } catch {
    /* enrichment optional if store unavailable */
  }

  const awaiting = experiences.filter(
    (e) =>
      e.status === "awaiting_corroboration" ||
      e.lifecycle === "discovered" ||
      e.lifecycle === "investigated",
  );
  if (awaiting.length > 0) {
    questions.push({
      question: `Which of ${awaiting.length} pending ${cityName} candidates have independent corroboration and clear visitor fit?`,
      category: "corroboration",
      priority: 1,
      status: "open",
      origin: "deficiency_pending_corroboration",
    });
  }

  if (!backlogMode) {
    for (const cat of CATEGORY_COVERAGE_TARGETS) {
      if ((byCat[cat] || 0) < 2) {
        questions.push({
          question: `What ${cat.replace(/_/g, " ")} experiences in the ${cityName} region are underrepresented in our knowledge?`,
          category: cat,
          priority: 2,
          status: "open",
          origin: "category_coverage_gap",
        });
      }
    }
  }

  const ready = experiences.filter(
    (e) => e.itineraryReady || e.lifecycle === "itinerary_eligible",
  );
  if (ready.length && !ready.some((e) => e.operations?.rainFriendly || e.practical?.rainFriendly)) {
    questions.push({
      question: `What exceptional rainy-day alternatives exist in ${cityName} beyond shopping malls?`,
      category: "rainy_day",
      priority: 1,
      status: "open",
      origin: "itinerary_deficiency_rain",
    });
  }

  if (!experiences.some((e) => /no.?car|transit|rideshare|walkable/i.test(JSON.stringify(e.bestFor || [])))) {
    questions.push({
      question: `What ${cityName} experiences work well without a rental car?`,
      category: "transport",
      priority: 2,
      status: "open",
      origin: "traveler_profile_gap",
    });
  }

  if (!backlogMode) {
    questions.push({
      question: `Where do ${cityName} residents consistently recommend eating outside tourist corridors?`,
      category: "dining",
      priority: cityId === "orlando" ? 1 : 3,
      status: "open",
      origin: "standing_local_favorites",
      generationKind: "self_generated",
    });
  }

  try {
    const deficiencies = inventoryDeficiencies(cityId);
    for (const q of deficiencies.questions) {
      questions.push({
        ...q,
        priority: 1,
      });
    }
  } catch {
    /* maintenance inventory optional during early enrollment */
  }

  if (!backlogMode) {
    questions.push({
      question: `What small towns or historic districts near ${cityName} are worth a half-day or full-day excursion?`,
      category: "regional_excursion",
      priority: 2,
      status: "open",
      origin: "geographic_freedom",
      generationKind: "self_generated",
    });

    questions.push({
      question: `What newly opened or recently changed experiences in ${cityName} deserve investigation?`,
      category: "newly_opened",
      priority: 3,
      status: "open",
      origin: "freshness",
      generationKind: "self_generated",
    });

    questions.push({
      question: `Which ${cityName} attractions are repeatedly described as overrated or poor value — and for whom?`,
      category: "negative_intelligence",
      priority: 2,
      status: "open",
      origin: "negative_destination_intelligence",
      generationKind: "self_generated",
    });
  }

  // Tag earlier deficiency-driven questions as self-generated
  for (const q of questions) {
    if (!q.generationKind) q.generationKind = "self_generated";
  }

  const learned = loadLearnedRegions(cityId);
  const geo = geographicResearchPriorities(cityId, experiences, learned);
  if (!backlogMode) {
    for (const q of geo.questions.slice(0, 12)) {
      questions.push({
        ...q,
        status: "open",
        origin: q.origin || "geographic_coverage",
        generationKind: q.generationKind || "self_generated",
      });
    }
  }

  // Blend a seed template occasionally for diversity (explicitly marked as seed)
  const seeds = seedResearchQuestions(cityId, cityName);
  if (seeds[0]) {
    questions.push({
      ...seeds[0],
      status: "open",
      origin: "seed_template_diversity",
      generationKind: "seed_template",
    });
  }

  // Dedupe by question text
  const seen = new Set();
  const unique = [];
  for (const q of questions) {
    const key = String(q.question || "").toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push({
      ...q,
      cityId,
      atUtc: new Date().toISOString(),
      generationKind: q.generationKind || "self_generated",
    });
  }

  unique.sort((a, b) => (a.priority || 9) - (b.priority || 9));
  return {
    questions: unique,
    next: unique[0] || null,
    coverageHint: { byCat, byLifecycle },
    geographicCoverage: geo.coverage,
    backlogMode,
    awaitingN,
    readyN,
  };
}

export function pickNextQuestion(generated) {
  return generated?.next || null;
}
