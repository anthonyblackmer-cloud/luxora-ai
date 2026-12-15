/**
 * Savings research education — learn why methods underperform; retain what works.
 * No paid APIs. Hypotheses → trials → measured yield → permanent memory.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { diagnoseDiscoveryOutcome } from "./savings_promo_verification.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "../../..");
const ROOT = path.join(
  REPO,
  ".local-luxora-server",
  "intelligence",
  "savings",
  "research_education",
);

function ensureDir(p) {
  fs.mkdirSync(p, { recursive: true });
}

function readJson(fp, fallback) {
  try {
    if (!fs.existsSync(fp)) return fallback;
    return JSON.parse(fs.readFileSync(fp, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJson(fp, obj) {
  ensureDir(path.dirname(fp));
  fs.writeFileSync(fp, JSON.stringify(obj, null, 2));
}

function appendJsonl(fp, row) {
  ensureDir(path.dirname(fp));
  fs.appendFileSync(fp, JSON.stringify(row) + "\n");
}

const DEFAULT_HYPOTHESES = [
  {
    id: "hyp-specials-paths",
    statement:
      "Derived /specials /deals /packages paths on tourism hosts yield more verified promos than hub homepages",
    status: "active",
  },
  {
    id: "hyp-merchant-direct",
    statement:
      "Following outbound merchant links from tourism pages finds more complimentary/% offers than tourism blurbs alone",
    status: "active",
  },
  {
    id: "hyp-promo-terms",
    statement:
      "Expanding terminology (% off, kids eat free, stay 3 pay 2) catches verified non-monetary offers that price-regex misses",
    status: "active",
  },
  {
    id: "hyp-avoid-repeat-failures",
    statement:
      "Re-fetching sources with repeated bot_block / robots_deny without method change wastes budget",
    status: "active",
  },
  {
    id: "hyp-category-balanced-probe",
    statement:
      "Category-balanced merchant probe allocation finds more diverse verified offers than first-N tourism-link order",
    status: "active",
  },
  {
    id: "hyp-merchant-relations-handoff",
    statement:
      "When online research is inconclusive/restricted, founder-approved email inquiry recovers merchant-confirmed offers without fabricating terms",
    status: "active",
  },
  {
    id: "hyp-amenity-vs-promo",
    statement:
      "Classifying permanent free parking/wifi as amenities (not promo discounts) keeps promotional stats honest while preserving customer value",
    status: "active",
  },
  {
    id: "hyp-resource-aware-queue",
    statement:
      "Persisting unprobed merchants in a resource-aware queue raises lifetime coverage without discarding discoveries to a fixed maxMerchants cap",
    status: "active",
  },
  {
    id: "hyp-merchant-direct-promo-paths",
    statement:
      "Probing /specials /deals /packages /coupons /seasonal /partners paths on merchant hosts finds more verified offers than homepage-only merchant-direct fetches",
    status: "active",
  },
  {
    id: "hyp-deficiency-first-customer-value",
    statement:
      "Weighting BnB/dining/recreation/family deficiencies from privacy-safe concierge gaps improves customer-value yield vs uniform geographic sampling alone",
    status: "active",
  },
  {
    id: "hyp-unique-knowledge-growth",
    statement:
      "Research success must count unique newly verified offers, not repeat re-verifications of the same source fingerprint",
    status: "active",
  },
  {
    id: "hyp-alt-authorized-sources-over-merchant-direct",
    statement:
      "When merchant-direct yield stays near zero, prefer tourism/CVB/state-park/NPS official pages and Merchant Relations email verification over repetitive merchant homepage probing",
    status: "active",
  },
];

const MERCHANT_DIRECT_METHODS = new Set([
  "orlando_eval_merchant_direct",
  "merchant_direct_promo_paths",
]);

function claimFingerprint(trial) {
  const claims = trial.claims || [];
  const claimPart = claims.length
    ? claims
        .map(
          (c) =>
            `${c.percentOff ?? ""}|${c.offerKind || ""}|${c.benefit || c.title || ""}`,
        )
        .join(";")
    : String(trial.outcome || "");
  return `${trial.sourceUrl || trial.sourceId || ""}::${claimPart}`;
}

export function loadEducationState() {
  const fp = path.join(ROOT, "state.json");
  const state = readJson(fp, null);
  if (state) return state;
  const fresh = {
    schema: "luxora_savings_research_education_v2",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    hypotheses: DEFAULT_HYPOTHESES,
    sourceReliability: {},
    methodYield: {},
    unsuccessfulSources: {},
    successfulMethods: [],
    uniqueVerifiedFingerprints: {},
    underperformingMethods: {},
    metrics: {
      pagesFetched: 0,
      verifiedOffersFound: 0,
      uniqueVerifiedOffers: 0,
      repeatVerifications: 0,
      permanentAmenitiesFound: 0,
      verifiedMonetary: 0,
      verifiedNonMonetary: 0,
      accessRestricted: 0,
      noPromoFound: 0,
      extractionGaps: 0,
      mrHandoffCandidates: 0,
    },
  };
  writeJson(fp, fresh);
  return fresh;
}

function markUnderperformingMethods(state) {
  state.underperformingMethods = state.underperformingMethods || {};
  for (const [method, m] of Object.entries(state.methodYield || {})) {
    if (!MERCHANT_DIRECT_METHODS.has(method) && !/merchant_direct/i.test(method)) {
      continue;
    }
    const trials = m.trials || 0;
    const verified = m.verified || 0;
    const unique = m.uniqueVerified || 0;
    if (trials >= 40 && verified === 0) {
      state.underperformingMethods[method] = {
        status: "underperforming",
        trials,
        verified,
        uniqueVerified: unique,
        notedAt: new Date().toISOString(),
        action:
          "Reduce repetitive probing; prefer tourism/park/official sources + Merchant Relations email handoff",
      };
      for (const h of state.hypotheses || []) {
        if (
          h.id === "hyp-merchant-direct" ||
          h.id === "hyp-merchant-direct-promo-paths"
        ) {
          h.status = "underperforming";
          h.evidence = `${method}: ${verified}/${trials} verified (${unique} unique)`;
        }
        if (h.id === "hyp-alt-authorized-sources-over-merchant-direct") {
          h.status = "active_priority";
        }
      }
    }
  }
}

export function recordResearchTrial(trial) {
  const state = loadEducationState();
  const outcome =
    trial.outcome ||
    diagnoseDiscoveryOutcome({
      fetchedOk: trial.fetchedOk,
      blocked: trial.blocked,
      botChallenge: trial.botChallenge,
      robotsDenied: trial.robotsDenied,
      claims: trial.claims || [],
      officialPriceOnly: trial.officialPriceOnly,
      priceNotFound: trial.priceNotFound,
    });

  const at = new Date().toISOString();
  const fp = claimFingerprint({ ...trial, outcome });
  let knowledgeGrowth = "none";

  state.updatedAt = at;
  state.metrics.pagesFetched += 1;
  const method = trial.method || "unknown";
  state.methodYield[method] = state.methodYield[method] || {
    trials: 0,
    verified: 0,
    uniqueVerified: 0,
    repeatVerified: 0,
    amenityOnly: 0,
    restricted: 0,
    empty: 0,
  };
  state.methodYield[method].trials += 1;

  const category = trial.category || trial.savingsCategory || null;
  if (category) {
    state.categoryMethodYield = state.categoryMethodYield || {};
    const ck = `${category}|${method}`;
    state.categoryMethodYield[ck] = state.categoryMethodYield[ck] || {
      category,
      method,
      trials: 0,
      verified: 0,
      uniqueVerified: 0,
      restricted: 0,
      empty: 0,
      amenityOnly: 0,
    };
    state.categoryMethodYield[ck].trials += 1;
  }

  const srcKey = trial.sourceUrl || trial.sourceId || "unknown";
  state.sourceReliability[srcKey] = state.sourceReliability[srcKey] || {
    trials: 0,
    verified: 0,
    uniqueVerified: 0,
    restricted: 0,
    lastOutcome: null,
  };
  state.sourceReliability[srcKey].trials += 1;
  state.sourceReliability[srcKey].lastOutcome = outcome;

  if (outcome.startsWith("promotion_verified")) {
    state.metrics.verifiedOffersFound += 1;
    state.methodYield[method].verified += 1;
    state.sourceReliability[srcKey].verified += 1;
    if (outcome.includes("non_monetary")) state.metrics.verifiedNonMonetary += 1;
    else if (outcome.includes("monetary")) state.metrics.verifiedMonetary += 1;
    else state.metrics.verifiedNonMonetary += 1;
    if (!state.successfulMethods.includes(method)) {
      state.successfulMethods.push(method);
    }
    if (category && state.categoryMethodYield?.[`${category}|${method}`]) {
      state.categoryMethodYield[`${category}|${method}`].verified += 1;
    }
    state.uniqueVerifiedFingerprints = state.uniqueVerifiedFingerprints || {};
    if (state.uniqueVerifiedFingerprints[fp]) {
      state.metrics.repeatVerifications =
        (state.metrics.repeatVerifications || 0) + 1;
      state.methodYield[method].repeatVerified =
        (state.methodYield[method].repeatVerified || 0) + 1;
      knowledgeGrowth = "repeat_verification";
    } else {
      state.uniqueVerifiedFingerprints[fp] = {
        firstAt: at,
        method,
        sourceUrl: trial.sourceUrl || null,
      };
      state.metrics.uniqueVerifiedOffers =
        (state.metrics.uniqueVerifiedOffers || 0) + 1;
      state.methodYield[method].uniqueVerified =
        (state.methodYield[method].uniqueVerified || 0) + 1;
      if (state.sourceReliability[srcKey]) {
        state.sourceReliability[srcKey].uniqueVerified =
          (state.sourceReliability[srcKey].uniqueVerified || 0) + 1;
      }
      if (category && state.categoryMethodYield?.[`${category}|${method}`]) {
        state.categoryMethodYield[`${category}|${method}`].uniqueVerified =
          (state.categoryMethodYield[`${category}|${method}`].uniqueVerified ||
            0) + 1;
      }
      knowledgeGrowth = "unique_new_verified";
    }
    delete state.unsuccessfulSources[srcKey];
  } else if (outcome === "permanent_amenity_verified_not_promo") {
    state.metrics.permanentAmenitiesFound =
      (state.metrics.permanentAmenitiesFound || 0) + 1;
    state.methodYield[method].amenityOnly =
      (state.methodYield[method].amenityOnly || 0) + 1;
    if (category && state.categoryMethodYield?.[`${category}|${method}`]) {
      state.categoryMethodYield[`${category}|${method}`].amenityOnly += 1;
    }
    knowledgeGrowth = "permanent_amenity_not_promo";
  } else if (outcome.startsWith("source_access_restrictions")) {
    state.metrics.accessRestricted += 1;
    state.methodYield[method].restricted += 1;
    state.sourceReliability[srcKey].restricted += 1;
    if (category && state.categoryMethodYield?.[`${category}|${method}`]) {
      state.categoryMethodYield[`${category}|${method}`].restricted += 1;
    }
    state.unsuccessfulSources[srcKey] = {
      streak: (state.unsuccessfulSources[srcKey]?.streak || 0) + 1,
      lastOutcome: outcome,
      lastAt: at,
      method,
    };
  } else if (
    outcome === "promotion_not_discovered_or_absent" ||
    outcome === "official_standard_pricing_no_discount"
  ) {
    state.metrics.noPromoFound += 1;
    state.methodYield[method].empty += 1;
    if (category && state.categoryMethodYield?.[`${category}|${method}`]) {
      state.categoryMethodYield[`${category}|${method}`].empty += 1;
    }
    state.unsuccessfulSources[srcKey] = {
      streak: (state.unsuccessfulSources[srcKey]?.streak || 0) + 1,
      lastOutcome: outcome,
      lastAt: at,
      method,
    };
  } else {
    state.metrics.extractionGaps += 1;
    state.methodYield[method].empty += 1;
    if (category && state.categoryMethodYield?.[`${category}|${method}`]) {
      state.categoryMethodYield[`${category}|${method}`].empty += 1;
    }
    // Merchant-direct extraction gaps: pause sooner (2) to cut waste
    const bump = MERCHANT_DIRECT_METHODS.has(method) ? 2 : 1;
    state.unsuccessfulSources[srcKey] = {
      streak: (state.unsuccessfulSources[srcKey]?.streak || 0) + bump,
      lastOutcome: outcome,
      lastAt: at,
      method,
      preferMerchantRelations:
        MERCHANT_DIRECT_METHODS.has(method) || /merchant_direct/i.test(method),
    };
  }

  const streak = state.unsuccessfulSources[srcKey]?.streak || 0;
  const pauseAt = MERCHANT_DIRECT_METHODS.has(method) ? 2 : 3;
  if (streak >= pauseAt && state.unsuccessfulSources[srcKey]) {
    state.unsuccessfulSources[srcKey].paused = true;
    state.unsuccessfulSources[srcKey].pauseReason = MERCHANT_DIRECT_METHODS.has(
      method,
    )
      ? "Merchant-direct underperforming on this host — redirect to alternate authorized sources / Merchant Relations"
      : "Repeated unsuccessful fetches — try alternate method before re-hitting";
  }

  markUnderperformingMethods(state);

  appendJsonl(path.join(ROOT, "trials.jsonl"), {
    atUtc: at,
    ...trial,
    outcome,
    knowledgeGrowth,
    fingerprint: fp,
  });

  writeJson(path.join(ROOT, "state.json"), state);
  return { outcome, state, knowledgeGrowth, fingerprint: fp };
}

/** Skip sources paused after repeated failures unless force. */
export function shouldSkipSource(sourceUrl, { force = false } = {}) {
  if (force) return false;
  const state = loadEducationState();
  const u = state.unsuccessfulSources[sourceUrl];
  return Boolean(u?.paused);
}

/** True when merchant-direct methods have exhausted budget without unique finds. */
export function isMerchantDirectUnderperforming() {
  const state = loadEducationState();
  markUnderperformingMethods(state);
  const keys = Object.keys(state.underperformingMethods || {});
  return keys.some((k) => /merchant_direct/i.test(k));
}

/** Cap deep promo-path probing when merchant-direct yield is near zero. */
export function merchantDirectPromoPathBudget() {
  if (isMerchantDirectUnderperforming()) return 1;
  const state = loadEducationState();
  const direct = state.methodYield?.orlando_eval_merchant_direct;
  if (direct && direct.trials >= 20 && (direct.uniqueVerified || 0) === 0) {
    return 2;
  }
  return 5;
}

export function noteMerchantRelationsHandoffCandidate() {
  const state = loadEducationState();
  state.metrics.mrHandoffCandidates =
    (state.metrics.mrHandoffCandidates || 0) + 1;
  state.updatedAt = new Date().toISOString();
  writeJson(path.join(ROOT, "state.json"), state);
}

export function buildEducationReport() {
  const state = loadEducationState();
  markUnderperformingMethods(state);
  const methods = Object.entries(state.methodYield || {}).map(([method, m]) => {
    const trials = m.trials || 0;
    const unique = m.uniqueVerified || 0;
    const verified = m.verified || 0;
    return {
      method,
      ...m,
      verifiedYield:
        trials > 0 ? Math.round((verified / trials) * 1000) / 10 : 0,
      uniqueVerifiedYield:
        trials > 0 ? Math.round((unique / trials) * 1000) / 10 : 0,
      knowledgeGrowthNote:
        verified > unique
          ? `${verified - unique} of ${verified} verified trials were repeat fingerprints — not new knowledge`
          : null,
    };
  });
  methods.sort((a, b) => b.uniqueVerifiedYield - a.uniqueVerifiedYield);
  const paused = Object.entries(state.unsuccessfulSources || {})
    .filter(([, v]) => v.paused)
    .map(([url, v]) => ({ url, ...v }));

  const categoryMethods = Object.values(state.categoryMethodYield || {}).map(
    (m) => ({
      ...m,
      verifiedYield:
        m.trials > 0 ? Math.round((m.verified / m.trials) * 1000) / 10 : 0,
      uniqueVerifiedYield:
        m.trials > 0
          ? Math.round(((m.uniqueVerified || 0) / m.trials) * 1000) / 10
          : 0,
    }),
  );
  categoryMethods.sort((a, b) => b.uniqueVerifiedYield - a.uniqueVerifiedYield);

  const hypIds = new Set((state.hypotheses || []).map((h) => h.id));
  for (const h of DEFAULT_HYPOTHESES) {
    if (!hypIds.has(h.id)) state.hypotheses.push(h);
  }
  writeJson(path.join(ROOT, "state.json"), state);

  const uniqueN = state.metrics.uniqueVerifiedOffers || 0;
  const verifiedN = state.metrics.verifiedOffersFound || 0;
  const repeatN = state.metrics.repeatVerifications || 0;

  return {
    schema: "luxora_savings_research_education_report_v3",
    atUtc: new Date().toISOString(),
    hypotheses: state.hypotheses,
    metrics: {
      ...state.metrics,
      knowledgeGrowthPrimary: {
        uniqueNewlyVerifiedOffers: uniqueN,
        repeatVerifications: repeatN,
        permanentAmenitiesFound: state.metrics.permanentAmenitiesFound || 0,
        rawVerifiedTrials: verifiedN,
        note: "Primary success metric is uniqueNewlyVerifiedOffers — not raw verified trial count",
      },
    },
    methodYield: methods,
    categoryMethodYield: categoryMethods.slice(0, 40),
    underperformingMethods: state.underperformingMethods || {},
    merchantDirectUnderperforming: isMerchantDirectUnderperforming(),
    successfulMethods: state.successfulMethods,
    pausedSourcesN: paused.length,
    pausedSourcesSample: paused.slice(0, 12),
    lessons: deriveLessons(state, methods, categoryMethods),
  };
}

function deriveLessons(state, methods, categoryMethods = []) {
  const lessons = [];
  const byUnique = [...methods].sort(
    (a, b) => (b.uniqueVerified || 0) - (a.uniqueVerified || 0),
  );
  const top = byUnique.find((m) => (m.uniqueVerified || 0) > 0) || methods[0];
  if (top && (top.uniqueVerified || top.verified) > 0) {
    lessons.push(
      `Highest unique knowledge-growth method: ${top.method} (${top.uniqueVerified || 0} unique / ${top.verified} verified trials; unique yield ${top.uniqueVerifiedYield}%)`,
    );
  }
  const topCat = categoryMethods.find((c) => (c.uniqueVerified || c.verified) > 0);
  if (topCat) {
    lessons.push(
      `Best category×method (unique): ${topCat.category} via ${topCat.method}`,
    );
  }
  if (isMerchantDirectUnderperforming()) {
    lessons.push(
      "Merchant-direct research underperforming (near-zero unique verified) — reduce repetitive probing; redirect eligible merchants to Merchant Relations email verification; prioritize tourism/CVB/state-park/NPS authorized pages",
    );
  }
  if ((state.metrics.repeatVerifications || 0) > (state.metrics.uniqueVerifiedOffers || 0)) {
    lessons.push(
      `Repeat verifications (${state.metrics.repeatVerifications}) exceed unique new offers (${state.metrics.uniqueVerifiedOffers || 0}) — do not treat raw verified trial % as knowledge growth`,
    );
  }
  if ((state.metrics.accessRestricted || 0) > (state.metrics.uniqueVerifiedOffers || 0)) {
    lessons.push(
      "Access restrictions exceed unique verified finds — prefer alternate public pages / derived specials paths / Merchant Relations handoff over rehitting blocked hosts",
    );
  }
  if ((state.metrics.verifiedNonMonetary || 0) > (state.metrics.verifiedMonetary || 0)) {
    lessons.push(
      "Non-monetary verified offers (%, complimentary, packages) currently outpace monetary pairs — keep typed verification; do not invent $",
    );
  }
  if ((state.metrics.permanentAmenitiesFound || 0) > 0) {
    lessons.push(
      "Permanent amenities (e.g. free parking) detected — retained as customer value, excluded from promotional discount counts",
    );
  }
  if ((state.metrics.noPromoFound || 0) > 5) {
    lessons.push(
      "Many pages have official pricing or no promo language — classify as official_standard_pricing / absent, then evaluate Merchant Relations inquiry worth",
    );
  }
  return lessons;
}
