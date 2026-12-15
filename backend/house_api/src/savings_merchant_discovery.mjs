/**
 * Autonomous merchant / local-business savings discovery.
 * Extends allowlisted Destination Intelligence sources — no seeded-catalog-only limit.
 * Never fabricates prices, promo codes, or eligibility.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { DESTINATION_SOURCE_ALLOWLIST } from "./luxora_intelligence/allowlisted_sources.mjs";
import { researchEligibleCityIds } from "./luxora_intelligence/destination_registry.mjs";
import {
  SAVINGS_CATEGORY_SEEDS,
  inferSavingsCategory,
} from "./savings_categories.mjs";
import {
  classifyOfferLane,
  listNormalizedOffers,
  extractPromoCandidates,
  recordSavingsResearchEvent,
} from "./savings_intelligence.mjs";
import {
  extractVerifiedPromoClaims,
  claimsToDealRows,
} from "./savings_promo_verification.mjs";
import {
  recordResearchTrial,
  shouldSkipSource,
} from "./savings_research_education.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "../../..");
const SAVINGS_ROOT = path.join(
  REPO,
  ".local-luxora-server",
  "intelligence",
  "savings",
);

/** Coverage gaps the founder called out — research priority, not quotas. */
export const PRIORITY_COVERAGE_CATEGORIES = [
  "accommodation",
  "dining",
  "recreation",
  "entertainment",
  "transport_parking",
  "shopping",
  "family_packages",
  "seasonal_promos",
  "attractions",
];

/** Elevated when concierge/customer deficiencies repeat. */
export const CUSTOMER_VALUE_DEFICIENCY_FOCUS = [
  "accommodation",
  "dining",
  "recreation",
  "family_packages",
];

const SPECIALS_PATH_HINTS = [
  "/deals",
  "/specials",
  "/offers",
  "/packages",
  "/promotions",
  "/promo",
  "/coupons",
  "/coupon",
  "/seasonal",
  "/partners",
  "/visitor",
  "/things-to-do",
  "/stay",
  "/hotels",
  "/bed-and-breakfast",
  "/inns",
  "/dining",
  "/eat",
  "/restaurants",
  "/family",
  "/mini-golf",
  "/golf",
  "/events",
];

const MERCHANT_NAME_RE =
  /\b([A-Z][A-Za-z0-9'&.-]{2,}(?:\s+[A-Z][A-Za-z0-9'&.-]{1,}){0,4})\b(?:\s+(?:offers?|specials?|discount|promo|package|deal|coupon|happy hour|%\s*off))/g;

function ensureDir(p) {
  fs.mkdirSync(p, { recursive: true });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

/**
 * Rank destinations for this research cycle.
 * Fair allocation: every eligible city appears; high-deficiency cities rise first.
 * No artificial offer quotas.
 */
function loadConciergeDeficiencyBoosts() {
  const boosts = Object.create(null);
  try {
    const fp = path.join(SAVINGS_ROOT, "knowledge_deficiencies.jsonl");
    if (!fs.existsSync(fp)) return boosts;
    const lines = fs.readFileSync(fp, "utf8").split(/\n/).filter(Boolean).slice(-250);
    for (const line of lines) {
      let row;
      try {
        row = JSON.parse(line);
      } catch {
        continue;
      }
      const city = String(row.cityId || "");
      if (!city) continue;
      boosts[city] = boosts[city] || { n: 0, categories: {} };
      boosts[city].n += 1;
      for (const cat of row.categories || []) {
        boosts[city].categories[cat] = (boosts[city].categories[cat] || 0) + 1;
      }
    }
  } catch {
    /* optional */
  }
  return boosts;
}

export function prioritizeCitiesForSavingsResearch({
  maxCities = 9,
  rotateOffset = 0,
} = {}) {
  const eligible = researchEligibleCityIds();
  const all = listNormalizedOffers({
    includeExpired: true,
    includeHistorical: true,
  });
  const byCity = {};
  for (const id of eligible) byCity[id] = [];
  for (const o of all) {
    if (!byCity[o.cityId]) byCity[o.cityId] = [];
    byCity[o.cityId].push(o);
  }
  const demand = loadConciergeDeficiencyBoosts();

  const scored = eligible.map((cityId, idx) => {
    const offers = byCity[cityId] || [];
    const verified = offers.filter(
      (o) => classifyOfferLane(o) === "verified_active",
    ).length;
    const cats = new Set(
      offers
        .filter((o) => classifyOfferLane(o) !== "historical")
        .map((o) => o.savingsCategory)
        .filter(Boolean),
    );
    const missingPriority = PRIORITY_COVERAGE_CATEGORIES.filter(
      (c) => !cats.has(c),
    );
    const missingCustomerValue = CUSTOMER_VALUE_DEFICIENCY_FOCUS.filter(
      (c) => !cats.has(c),
    );
    const demandRow = demand[cityId];
    const demandBoost = demandRow
      ? Math.min(60, demandRow.n * 10) +
        CUSTOMER_VALUE_DEFICIENCY_FOCUS.reduce(
          (n, c) => n + Math.min(20, (demandRow.categories[c] || 0) * 8),
          0,
        )
      : 0;
    const deficiency =
      (verified === 0 ? 100 : 0) +
      missingPriority.length * 12 +
      missingCustomerValue.length * 18 +
      Math.max(0, 3 - offers.length) * 8 +
      demandBoost;
    return {
      cityId,
      verifiedActive: verified,
      lifetimeDiscoveries: offers.length,
      missingPriorityCategories: missingPriority,
      missingCustomerValueCategories: missingCustomerValue,
      customerDemandBoost: demandBoost,
      deficiencyScore: deficiency,
      rotateIndex: (idx + rotateOffset) % eligible.length,
    };
  });

  scored.sort((a, b) => {
    if (b.deficiencyScore !== a.deficiencyScore)
      return b.deficiencyScore - a.deficiencyScore;
    return a.rotateIndex - b.rotateIndex;
  });

  return scored.slice(0, Math.min(maxCities, scored.length));
}

export function merchantDiscoverySourcesForCity(cityId) {
  const list = DESTINATION_SOURCE_ALLOWLIST[cityId] || [];
  // Prefer tourism + municipal + local pubs; exclude community_discussion for promo claims
  const primary = list.filter((s) =>
    /tourism_authority|state_tourism|municipal_official|official|local_publication|park_authority|official_state_park/.test(
      String(s.kind || ""),
    ),
  );

  const expanded = [];
  const seen = new Set();
  for (const s of primary) {
    if (!s.url || seen.has(s.url)) continue;
    seen.add(s.url);
    expanded.push({ ...s, discoveryRole: "hub" });
    // Derive public specials/stay/dining paths from same host (authorized polite GET if robots allow)
    try {
      const u = new URL(s.url);
      for (const hint of SPECIALS_PATH_HINTS) {
        const derived = `${u.origin}${hint}/`;
        if (seen.has(derived)) continue;
        seen.add(derived);
        expanded.push({
          id: `${s.id}${hint.replace(/\//g, "_")}`,
          name: `${s.name} ${hint}`,
          url: derived,
          kind: s.kind,
          use: ["deals", "packages", "dining", "stay"],
          discoveryRole: "derived_specials_path",
          parentSourceId: s.id,
        });
      }
    } catch {
      /* skip bad url */
    }
  }
  return expanded;
}

export function extractMerchantMentions(html, { cityId, sourceId, sourceUrl } = {}) {
  if (!html) return [];
  const plain = String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");
  const out = [];
  const seen = new Set();
  let m;
  const re = new RegExp(MERCHANT_NAME_RE.source, "g");
  while ((m = re.exec(plain)) !== null) {
    const merchant = String(m[1] || "").trim();
    if (merchant.length < 4 || merchant.length > 60) continue;
    if (/^(The|And|For|With|From|Visit|Official|Home|About)$/i.test(merchant))
      continue;
    const key = merchant.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const ctxStart = Math.max(0, m.index - 40);
    const ctx = plain.slice(ctxStart, m.index + m[0].length + 80).trim();
    const category = inferSavingsCategory(ctx);
    out.push({
      merchant,
      snippet: ctx.slice(0, 160),
      savingsCategory: category,
      cityId,
      sourceId,
      sourceUrl,
    });
  }
  return out.slice(0, 20);
}

/**
 * Build awaiting_verification merchant-side offer candidates (no prices).
 */
export function merchantMentionsToCandidates(mentions) {
  return mentions.map((x) => {
    const key = `${x.cityId}:${x.merchant}`.toLowerCase();
    const id = `merchant-cand-${Buffer.from(key).toString("base64url").slice(0, 28)}`;
    return {
      id,
      title: `${x.merchant} — promotional mention (unverified)`,
      category: "attractions",
      savingsCategory: x.savingsCategory || "seasonal_promos",
      offerKind: "merchant_promo_candidate",
      merchant: x.merchant,
      officialPriceUsd: null,
      discountPriceUsd: null,
      sourceName: x.sourceId || "merchant_discovery",
      sourceUrl: x.sourceUrl || null,
      confidence: "estimated",
      verification: {
        status: "awaiting_verification",
        checkedAt: new Date().toISOString(),
        note: "Merchant/promo language on allowlisted page — prices not fabricated",
      },
      itineraryTags: [
        x.savingsCategory || "seasonal_promos",
        "merchant_candidate",
        "savings_candidate",
      ],
      familyFriendly: true,
      popularityScore: 38,
      milesFromOrlando: 0,
      fabricated: false,
      customerFacing: false,
      cityId: x.cityId,
      offerDescription: x.snippet,
    };
  });
}

/**
 * Discover merchants + promo candidates for a city using polite allowlisted fetches.
 * fetchText / robotsAllows injected from ticket worker to avoid duplicate HTTP stacks.
 */
export async function discoverMerchantsForCity(
  cityId,
  {
    fetchText,
    robotsAllows,
    userAgent,
    minIntervalMs = 2500,
    maxSources = 6,
    preferPriorityCategories = true,
  } = {},
) {
  if (typeof fetchText !== "function" || typeof robotsAllows !== "function") {
    return { candidates: [], merchants: [], sourcesTried: 0, sourcesOk: 0 };
  }

  const sources = merchantDiscoverySourcesForCity(cityId);
  // Prefer hubs + paths matching priority coverage deficiencies
  const ranked = sources.sort((a, b) => {
    const score = (s) => {
      let n = s.discoveryRole === "hub" ? 10 : 0;
      const u = String(s.url || "").toLowerCase();
      if (/deal|special|offer|promo|coupon|package/.test(u)) n += 8;
      if (/dining|eat|restaurant|food/.test(u)) n += 6;
      if (/hotel|stay|lodg|bnb|inn/.test(u)) n += 6;
      if (/golf|recreation|park|family/.test(u)) n += 4;
      if (preferPriorityCategories && /shop|transport|parking/.test(u)) n += 3;
      return n;
    };
    return score(b) - score(a);
  });

  const candidates = [];
  const verifiedDeals = [];
  const merchants = [];
  const seenIds = new Set();
  let sourcesTried = 0;
  let sourcesOk = 0;

  for (const src of ranked.slice(0, maxSources)) {
    sourcesTried += 1;
    if (shouldSkipSource(src.url)) continue;
    try {
      const robots = await robotsAllows(src.url, userAgent);
      if (!robots.allowed) {
        recordResearchTrial({
          method: "merchant_discovery_hub",
          sourceUrl: src.url,
          cityId,
          robotsDenied: true,
          fetchedOk: false,
        });
        continue;
      }
      const fetched = await fetchText(src.url, userAgent);
      if (!fetched.ok || !fetched.text) {
        recordResearchTrial({
          method: "merchant_discovery_hub",
          sourceUrl: src.url,
          cityId,
          fetchedOk: false,
          blocked: true,
        });
        continue;
      }
      // Soft skip bot walls
      if (/captcha|cf-browser-verification|access denied/i.test(fetched.text.slice(0, 2000))) {
        recordResearchTrial({
          method: "merchant_discovery_hub",
          sourceUrl: src.url,
          cityId,
          fetchedOk: true,
          botChallenge: true,
        });
        continue;
      }
      sourcesOk += 1;

      const claims = extractVerifiedPromoClaims(fetched.text, {
        cityId,
        sourceId: src.id,
        sourceUrl: fetched.finalUrl || src.url,
        merchant: src.name,
      });
      recordResearchTrial({
        method: "merchant_discovery_hub",
        sourceUrl: src.url,
        cityId,
        fetchedOk: true,
        claims,
      });
      for (const row of claimsToDealRows(claims, { cityId })) {
        if (seenIds.has(row.id)) continue;
        seenIds.add(row.id);
        verifiedDeals.push(row);
      }

      const promo = extractPromoCandidates(fetched.text, {
        cityId,
        sourceId: src.id,
        sourceUrl: fetched.finalUrl || src.url,
      });
      for (const c of promo) {
        if (seenIds.has(c.id)) continue;
        seenIds.add(c.id);
        candidates.push({ ...c, customerFacing: false, merchant: c.merchant || null });
      }
      const mentions = extractMerchantMentions(fetched.text, {
        cityId,
        sourceId: src.id,
        sourceUrl: fetched.finalUrl || src.url,
      });
      for (const m of mentions) merchants.push(m);
      for (const c of merchantMentionsToCandidates(mentions)) {
        if (seenIds.has(c.id)) continue;
        seenIds.add(c.id);
        candidates.push(c);
      }
    } catch {
      /* polite skip */
    }
    await sleep(minIntervalMs);
  }

  recordSavingsResearchEvent({
    kind: "merchant_discovery",
    cityId,
    sourcesTried,
    sourcesOk,
    candidatesN: candidates.length,
    verifiedDealsN: verifiedDeals.length,
    merchantsN: merchants.length,
    priorityCategories: PRIORITY_COVERAGE_CATEGORIES,
  });

  return { candidates, merchants, verifiedDeals, sourcesTried, sourcesOk };
}

/** Stable fingerprint of customer-facing offer terms (not timestamps). */
export function offerTermsFingerprint(deal) {
  const payload = [
    deal.title || "",
    deal.description || deal.detail || "",
    deal.percentOff ?? "",
    deal.verifiedSavingsUsd ?? deal.discountPriceUsd ?? "",
    deal.officialPriceUsd ?? "",
    deal.eligibility || "",
    deal.restrictions || deal.blackoutDates || "",
    deal.promoCode || "",
    deal.offerKind || "",
    deal.expiresAt || "",
    deal.redemptionUrl || deal.sourceUrl || "",
  ].join("|");
  return crypto.createHash("sha256").update(payload).digest("hex").slice(0, 20);
}

/**
 * Volatility-aware next maintenance due time.
 * Near-expiry and % promos recheck often; permanent amenities rarely.
 */
export function nextMaintenanceDueAt(deal, { fromMs = Date.now() } = {}) {
  const kind = String(deal.offerKind || "");
  const exp = Date.parse(deal.expiresAt || "");
  let intervalDays = 14;
  if (kind === "permanent_free_amenity" || kind === "free_experience") {
    intervalDays = 45;
  } else if (
    kind === "eligibility_restricted_offer" ||
    kind === "verified_percentage_discount"
  ) {
    intervalDays = 7;
  } else if (
    kind === "verified_monetary_discount" ||
    kind === "verified_promotional_package"
  ) {
    intervalDays = 5;
  } else if (
    kind === "promo_page_candidate" ||
    kind === "merchant_promo_candidate" ||
    deal.verification?.status === "awaiting_verification"
  ) {
    intervalDays = 3;
  }
  if (Number.isFinite(exp)) {
    const daysLeft = (exp - fromMs) / 86400000;
    if (daysLeft >= 0 && daysLeft < 5) intervalDays = Math.min(intervalDays, 1);
    else if (daysLeft >= 0 && daysLeft < 14) intervalDays = Math.min(intervalDays, 3);
  }
  // Low source reliability → sooner recheck
  if (deal.verification?.sourceReliability === "low") {
    intervalDays = Math.min(intervalDays, 4);
  }
  return new Date(fromMs + intervalDays * 86400000).toISOString();
}

export function isOfferDueForMaintenance(deal, { now = Date.now() } = {}) {
  const due = Date.parse(deal.verification?.nextMaintenanceDueAt || "");
  if (!Number.isFinite(due)) return true;
  return due <= now;
}

/**
 * Revisit existing offers with real term/expiry checks.
 * Pass contentChecks[{offerId, text|fingerprint|unavailable}] to compare live source
 * content — timestamp-only refreshes are counted separately and do not inflate
 * "terms changed" metrics.
 */
export function maintainExistingOffers(
  deals,
  { cityId, contentChecks = null } = {},
) {
  const now = Date.now();
  const checkMap = new Map();
  for (const c of contentChecks || []) {
    if (c?.offerId) checkMap.set(c.offerId, c);
  }

  let revisitedN = 0;
  let contentCheckedN = 0;
  let timestampOnlyN = 0;
  let skippedNotDueN = 0;
  let termsChangedN = 0;
  let expirationsDetectedN = 0;
  let sourceUnavailableN = 0;
  const out = [];

  for (const raw of deals || []) {
    let deal = { ...raw };
    const due = isOfferDueForMaintenance(deal, { now });
    if (!due && !checkMap.has(deal.id)) {
      skippedNotDueN += 1;
      out.push(deal);
      continue;
    }

    revisitedN += 1;
    const exp = Date.parse(deal.expiresAt || "");
    if (Number.isFinite(exp) && exp < now) {
      if (
        deal.verification?.status !== "expired" &&
        deal.confidence !== "historical"
      ) {
        expirationsDetectedN += 1;
      }
      deal.confidence = "historical";
      deal.customerFacing = false;
      deal.verification = {
        ...(deal.verification || {}),
        status: "expired",
        checkedAt: new Date().toISOString(),
        lastContentCheckedAt: new Date().toISOString(),
        note: "Maintenance pass — expired; retained for seasonal pattern learning only",
        nextMaintenanceDueAt: nextMaintenanceDueAt(
          { ...deal, offerKind: "permanent_free_amenity" },
          { fromMs: now },
        ),
      };
      out.push(deal);
      continue;
    }

    const check = checkMap.get(deal.id);
    const priorFp =
      deal.verification?.termsFingerprint || offerTermsFingerprint(deal);

    if (check) {
      contentCheckedN += 1;
      if (check.unavailable) {
        sourceUnavailableN += 1;
        deal.verification = {
          ...(deal.verification || {}),
          lastMaintainedAt: new Date().toISOString(),
          lastContentCheckedAt: new Date().toISOString(),
          lastContentCheckResult: "source_unavailable",
          termsFingerprint: priorFp,
          nextMaintenanceDueAt: nextMaintenanceDueAt(deal, {
            fromMs: now + 2 * 86400000,
          }),
          note: `${deal.verification?.note || ""} | Maintenance: source unavailable — scheduled sooner recheck`.trim(),
        };
      } else {
        let liveFp = check.fingerprint || null;
        if (!liveFp && check.text) {
          // Compare against extracted claim surface when full re-parse not supplied
          liveFp = crypto
            .createHash("sha256")
            .update(
              String(check.text)
                .replace(/\s+/g, " ")
                .slice(0, 12000),
            )
            .digest("hex")
            .slice(0, 20);
        }
        if (check.termsFingerprint) liveFp = check.termsFingerprint;
        if (
          check.changedTerms === true ||
          (liveFp &&
            deal.verification?.contentBodyFingerprint &&
            liveFp !== deal.verification.contentBodyFingerprint)
        ) {
          termsChangedN += 1;
          deal.verification = {
            ...(deal.verification || {}),
            lastMaintainedAt: new Date().toISOString(),
            lastContentCheckedAt: new Date().toISOString(),
            lastContentCheckResult: "terms_or_source_changed",
            priorContentBodyFingerprint:
              deal.verification?.contentBodyFingerprint || null,
            contentBodyFingerprint: liveFp,
            termsFingerprint: priorFp,
            needsReVerification: true,
            nextMaintenanceDueAt: nextMaintenanceDueAt(deal, { fromMs: now }),
            note: `${deal.verification?.note || ""} | Maintenance detected source/term change — flagged for re-verification`.trim(),
          };
        } else {
          deal.verification = {
            ...(deal.verification || {}),
            lastMaintainedAt: new Date().toISOString(),
            lastContentCheckedAt: new Date().toISOString(),
            lastContentCheckResult: "unchanged",
            contentBodyFingerprint:
              liveFp || deal.verification?.contentBodyFingerprint || null,
            termsFingerprint: priorFp,
            nextMaintenanceDueAt: nextMaintenanceDueAt(deal, { fromMs: now }),
          };
        }
      }
    } else {
      // Local structural maintenance only (expiry already handled) — not a content check
      timestampOnlyN += 1;
      if (
        deal.verification?.status === "awaiting_verification" &&
        deal.updatedAt &&
        now - Date.parse(deal.updatedAt) > 30 * 86400000
      ) {
        deal.verification = {
          ...(deal.verification || {}),
          lastMaintainedAt: new Date().toISOString(),
          termsFingerprint: priorFp,
          nextMaintenanceDueAt: nextMaintenanceDueAt(deal, { fromMs: now }),
          note: `${deal.verification?.note || ""} | Stale candidate — needs content re-probe`.trim(),
          needsReVerification: true,
        };
      } else {
        deal.verification = {
          ...(deal.verification || {}),
          lastMaintainedAt: new Date().toISOString(),
          termsFingerprint: priorFp,
          nextMaintenanceDueAt: nextMaintenanceDueAt(deal, { fromMs: now }),
          lastContentCheckResult:
            deal.verification?.lastContentCheckResult || "deferred_no_fetch",
        };
      }
    }
    out.push(deal);
  }

  const state = {
    lastAt: new Date().toISOString(),
    cityId: cityId || null,
    revisitedN,
    contentCheckedN,
    timestampOnlyN,
    skippedNotDueN,
    termsChangedN,
    expirationsDetectedN,
    sourceUnavailableN,
    replacementsN: 0,
    note: "termsChanged counts content/source diffs only — not timestamp refreshes",
  };
  try {
    ensureDir(SAVINGS_ROOT);
    const prevPath = path.join(SAVINGS_ROOT, "maintenance_latest.json");
    let prev = {};
    if (fs.existsSync(prevPath)) {
      prev = JSON.parse(fs.readFileSync(prevPath, "utf8"));
    }
    const merged = {
      lastAt: state.lastAt,
      revisitedN: (prev.revisitedN || 0) + revisitedN,
      contentCheckedN: (prev.contentCheckedN || 0) + contentCheckedN,
      timestampOnlyN: (prev.timestampOnlyN || 0) + timestampOnlyN,
      skippedNotDueN: (prev.skippedNotDueN || 0) + skippedNotDueN,
      termsChangedN: (prev.termsChangedN || 0) + termsChangedN,
      expirationsDetectedN:
        (prev.expirationsDetectedN || 0) + expirationsDetectedN,
      sourceUnavailableN: (prev.sourceUnavailableN || 0) + sourceUnavailableN,
      replacementsN: prev.replacementsN || 0,
      lastCityId: cityId || prev.lastCityId || null,
      note: state.note,
    };
    fs.writeFileSync(prevPath, JSON.stringify(merged, null, 2));
  } catch {
    /* non-fatal */
  }

  return { deals: out, maintenance: state };
}

export function categoryCoverageSeeds() {
  return [...SAVINGS_CATEGORY_SEEDS];
}
