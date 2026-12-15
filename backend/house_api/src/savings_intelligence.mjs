/**
 * Savings Intelligence — extends ticket deals store + Destination Intelligence.
 * No parallel customer product. Never fabricates prices, codes, or savings.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  SUPPORTED_CITIES,
  readLiveBundle,
  statusSnapshot,
  readMeta,
  dealsDir,
} from "./ticket_deals_store.mjs";
import {
  SAVINGS_CATEGORY_SEEDS,
  OFFER_VERIFICATION_STATUSES,
  inferSavingsCategory,
  PROMO_KEYWORD_HINTS,
} from "./savings_categories.mjs";
import { DESTINATION_SOURCE_ALLOWLIST } from "./luxora_intelligence/allowlisted_sources.mjs";
import { researchEligibleCityIds } from "./luxora_intelligence/destination_registry.mjs";
import { buildEducationReport } from "./savings_research_education.mjs";
import { cleanCustomerFacingTitle } from "./savings_promo_verification.mjs";
import { pushDeficiency } from "./luxora_intelligence/knowledge_store.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "../../..");
const INTEL_ROOT = path.join(REPO, ".local-luxora-server", "intelligence");
const SAVINGS_ROOT = path.join(INTEL_ROOT, "savings");

function ensureDir(p) {
  fs.mkdirSync(p, { recursive: true });
}

function appendJsonl(fp, row) {
  ensureDir(path.dirname(fp));
  fs.appendFileSync(fp, JSON.stringify(row) + "\n");
}

function dayKey(iso) {
  return String(iso || "").slice(0, 10);
}

function todayUtc() {
  return new Date().toISOString().slice(0, 10);
}

function inLastDays(iso, days) {
  const t = Date.parse(iso || "");
  if (!Number.isFinite(t)) return false;
  return Date.now() - t <= days * 86400000;
}

export function normalizeOfferFields(deal, cityId) {
  const rawTitle = deal.title || "";
  const title = cleanCustomerFacingTitle(rawTitle, {
    fallback: deal.complimentaryBenefit || deal.packageTerms || "Verified offer",
  });
  const savingsCategory =
    deal.savingsCategory ||
    inferSavingsCategory(`${title} ${deal.category || ""}`, deal.category);
  const verification = deal.verification || {};
  let verificationStatus =
    verification.status ||
    (deal.confidence === "verified"
      ? "verified_active"
      : deal.confidence === "historical"
        ? "historical"
        : "estimated_not_live_verified");

  const exp = Date.parse(deal.expiresAt || "");
  if (Number.isFinite(exp) && exp < Date.now()) {
    verificationStatus = "expired";
  }

  const official =
    typeof deal.officialPriceUsd === "number" ? deal.officialPriceUsd : null;
  const discount =
    typeof deal.discountPriceUsd === "number" ? deal.discountPriceUsd : null;
  const hasVerifiedPair =
    verificationStatus === "verified_active" &&
    official != null &&
    discount != null &&
    discount < official;
  const savingsUsd =
    hasVerifiedPair ||
    (official != null &&
      discount != null &&
      discount < official &&
      verificationStatus !== "expired" &&
      verificationStatus !== "rejected")
      ? Math.max(0, official - discount)
      : null;

  // Never invent promo codes
  const promoCode =
    deal.promoCode && String(deal.promoCode).trim()
      ? String(deal.promoCode).trim()
      : null;

  return {
    ...deal,
    cityId: deal.cityId || cityId,
    title,
    sourceTitleRaw: deal.sourceTitleRaw || rawTitle || null,
    savingsCategory,
    offerKind: deal.offerKind || "admission_or_experience",
    merchant: deal.merchant || deal.sourceName || null,
    location: deal.location || deal.placeId || cityId,
    offerDescription: deal.offerDescription || title,
    originalPriceUsd: official,
    discountedPriceUsd: discount,
    verifiedSavingsUsd: hasVerifiedPair ? savingsUsd : null,
    potentialSavingsUsd:
      savingsUsd != null && !hasVerifiedPair ? savingsUsd : null,
    promoCode,
    startAt: deal.startAt || null,
    expiresAt: deal.expiresAt || null,
    eligibility: deal.eligibility || null,
    eligibilityAssumed: false,
    blackoutDates: deal.blackoutDates || null,
    mandatoryFeesNote: deal.mandatoryFeesNote || null,
    redemptionUrl: deal.sourceUrl || deal.redemptionUrl || null,
    supportingSource: deal.sourceName || null,
    lastVerifiedAtUtc:
      verification.officialVerifiedAt ||
      verification.checkedAt ||
      deal.updatedAt ||
      null,
    availabilityStatus: verificationStatus,
    verificationStatus,
    confidence: deal.confidence || "estimated",
    fabricated: false,
  };
}

export function listNormalizedOffers({
  cityId = null,
  includeExpired = false,
  includeHistorical = true,
  customerFacingOnly = false,
} = {}) {
  const cities = cityId ? [cityId] : [...SUPPORTED_CITIES];
  const out = [];
  for (const c of cities) {
    const bundle = readLiveBundle(c);
    if (!bundle?.deals) continue;
    for (const d of bundle.deals) {
      const n = normalizeOfferFields(d, c);
      const lane = classifyOfferLane(n);
      if (!includeExpired && lane === "expired") continue;
      if (!includeHistorical && lane === "historical") continue;
      if (customerFacingOnly && !isCustomerFacingOffer(n)) continue;
      out.push(n);
    }
  }
  return out;
}

/**
 * Honest lane classification for founder reporting.
 * historical / expired / rejected are never "active".
 */
export function classifyOfferLane(offer) {
  if (offer.rejected === true || offer.confidence === "rejected") return "rejected";
  const st = String(offer.verificationStatus || offer.verification?.status || "");
  const conf = String(offer.confidence || "");
  if (st === "expired" || st === "expiry_rolled_forward_estimated") return "expired";
  if (
    conf === "historical" ||
    st === "historical" ||
    st === "source_blocked_or_unavailable"
  ) {
    return "historical";
  }
  if (st === "rejected") return "rejected";
  // Official gate pricing alone is not a verified discount
  if (st === "official_price_verified" && !isVerifiedPromotionalOffer(offer)) {
    return "official_standard_pricing";
  }
  // Verified promotional offer (typed), permanent amenity value, or verified confidence
  if (
    isVerifiedPromotionalOffer(offer) ||
    isPermanentAmenityOffer(offer) ||
    st === "verified_active" ||
    (conf === "verified" && st !== "official_price_verified")
  ) {
    return "verified_active";
  }
  if (conf === "verified" && st === "official_price_verified") {
    return "official_standard_pricing";
  }
  // Unverified candidates / estimated / discount-unverified
  return "unverified_candidate";
}

const VERIFIED_PROMO_KINDS = new Set([
  "verified_monetary_discount",
  "verified_percentage_discount",
  "verified_complimentary_benefit",
  "verified_promotional_package",
  "verified_selection_dependent",
  "eligibility_restricted_offer",
  "free_experience",
]);

const CUSTOMER_VALUE_KINDS = new Set([
  ...VERIFIED_PROMO_KINDS,
  "permanent_free_amenity",
]);

/** True when this is a verified promotional offer (not mere gate pricing or permanent amenity). */
export function isVerifiedPromotionalOffer(offer) {
  const kind = String(offer.offerKind || "");
  if (kind === "permanent_free_amenity" || kind === "official_standard_pricing") {
    return false;
  }
  if (offer.isPromotionalDiscount === false && kind === "permanent_free_amenity") {
    return false;
  }
  if (VERIFIED_PROMO_KINDS.has(kind)) return true;
  const st = String(offer.verificationStatus || offer.verification?.status || "");
  if (st === "verified_active" && offer.percentOff != null) return true;
  if (
    st === "verified_active" &&
    offer.complimentaryBenefit &&
    !/\b(?:free|complimentary)\s+(?:parking|wifi|wi-?fi)\b/i.test(
      String(offer.complimentaryBenefit),
    )
  ) {
    return true;
  }
  if (st === "verified_active" && offer.packageTerms) return true;
  if (
    st === "verified_active" &&
    Number(offer.originalPriceUsd) > 0 &&
    Number(offer.discountedPriceUsd) > 0 &&
    Number(offer.discountedPriceUsd) < Number(offer.originalPriceUsd)
  ) {
    return true;
  }
  return false;
}

export function isPermanentAmenityOffer(offer) {
  if (String(offer.offerKind || "") === "permanent_free_amenity") return true;
  if (offer.isPermanentAmenity === true) return true;
  return /\b(?:free|complimentary)\s+(?:parking|wifi|wi-?fi)\b/i.test(
    String(offer.complimentaryBenefit || offer.title || ""),
  );
}

/**
 * Customer-facing = verified promotional offer, permanent amenity value,
 * or verified priced discount — not expired/historical, customerFacing≠false.
 * Ordinary official_price_verified gate pricing alone is NOT customer-facing savings.
 * Permanent amenities are customer value but excluded from promotional offer counts.
 */
export function isCustomerFacingOffer(offer) {
  // Never surface internal Merchant Relations E2E fixtures to customers.
  // Labels alone are not enough — also scan verification/merchant email fields.
  const merchantBlob = [
    offer.merchant,
    offer.supportingSource,
    offer.source,
    offer.id,
    offer.verification?.merchantEmail,
    offer.merchantEmail,
    offer.contactEmail,
    offer.verification?.note,
  ]
    .filter(Boolean)
    .join(" ");
  if (
    /luxora internal mr test|internal_e2e|luxora-mr-internal-test/i.test(
      merchantBlob,
    )
  ) {
    return false;
  }
  // Estimated / unverified / awaiting must never appear as verified customer offers
  const st = String(offer.verificationStatus || offer.verification?.status || "");
  const conf = String(offer.confidence || "");
  if (
    conf === "estimated" ||
    conf === "historical" ||
    conf === "rejected" ||
    st === "estimated_not_live_verified" ||
    st === "awaiting_verification" ||
    st === "official_verified_discount_unverified" ||
    st === "source_blocked_or_unavailable" ||
    st === "expired" ||
    st === "rejected"
  ) {
    // Typed kinds only pass when explicitly verified_active + confidence verified
    if (!(st === "verified_active" && conf === "verified")) {
      return false;
    }
  }
  const typedValue =
    CUSTOMER_VALUE_KINDS.has(String(offer.offerKind || "")) ||
    isVerifiedPromotionalOffer(offer) ||
    isPermanentAmenityOffer(offer);
  if (offer.customerFacing === false && !typedValue) return false;
  if (classifyOfferLane(offer) !== "verified_active") return false;
  if (offer.eligibility && offer.eligibilityAssumed === true) return false;
  // Gate price only — not a discount
  if (
    st === "official_price_verified" &&
    !isVerifiedPromotionalOffer(offer) &&
    !isPermanentAmenityOffer(offer)
  ) {
    return false;
  }
  // Require explicit verified confidence for customer presentation
  if (conf !== "verified" && st !== "verified_active") return false;
  if (typedValue && (conf === "verified" || st === "verified_active")) return true;
  // Legacy: verified confidence with honest monetary pair
  if (
    conf === "verified" &&
    Number(offer.originalPriceUsd) > 0 &&
    Number(offer.discountedPriceUsd) > 0 &&
    Number(offer.discountedPriceUsd) < Number(offer.originalPriceUsd)
  ) {
    return true;
  }
  return false;
}

/** Only count verified discount deltas when both prices were stated — never invent $. */
export function verifiedCustomerFacingSavingsUsd(offer) {
  if (!isCustomerFacingOffer(offer)) return 0;
  if (offer.monetarySavingsClaimable === false) return 0;
  if (typeof offer.verifiedSavingsUsd === "number" && offer.verifiedSavingsUsd > 0) {
    return offer.verifiedSavingsUsd;
  }
  const official = Number(offer.originalPriceUsd);
  const discount = Number(offer.discountedPriceUsd);
  if (!Number.isFinite(official) || !Number.isFinite(discount)) return 0;
  if (discount >= official || discount <= 0) return 0;
  const st = String(offer.verificationStatus || "");
  if (st === "official_verified_discount_unverified") return 0;
  if (st === "official_price_verified" && discount >= official) return 0;
  if (
    offer.offerKind === "verified_monetary_discount" ||
    st === "verified_active" ||
    offer.confidence === "verified"
  ) {
    return Math.max(0, official - discount);
  }
  return 0;
}

/** Human-readable verified benefit when $ is not claimable. */
export function verifiedOfferBenefitSummary(offer) {
  if (!isCustomerFacingOffer(offer)) return null;
  if (offer.percentOff != null) {
    const upTo = offer.percentOffIsUpTo === true;
    const base = upTo
      ? `up to ${offer.percentOff}% off (stated)`
      : `${offer.percentOff}% off (stated)`;
    if (offer.eligibility || offer.requiresEligibilityConfirm) {
      return `${base}; eligibility restricted — confirm with customer`;
    }
    return base;
  }
  if (isPermanentAmenityOffer(offer)) {
    return `${offer.complimentaryBenefit || "Permanently free amenity"} (not a promotional discount)`;
  }
  if (offer.complimentaryBenefit) return String(offer.complimentaryBenefit);
  if (offer.packageTerms) return String(offer.packageTerms);
  const usd = verifiedCustomerFacingSavingsUsd(offer);
  if (usd > 0) return `Save ~$${usd}`;
  if (offer.offerKind === "verified_selection_dependent") {
    return offer.offerDescription || "Promotional terms verified — value depends on selection";
  }
  if (offer.offerKind === "eligibility_restricted_offer") {
    return (
      offer.offerDescription ||
      "Eligibility-restricted offer — do not assume the customer qualifies"
    );
  }
  return offer.offerDescription || offer.title || null;
}

/**
 * Extract promo candidate titles from allowlisted tourism HTML.
 * Candidates never invent prices — awaiting_verification only.
 */
export function extractPromoCandidates(html, { cityId, sourceId, sourceUrl } = {}) {
  if (!html) return [];
  const plain = String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");
  const candidates = [];
  const seen = new Set();
  // Sentences / headings mentioning savings language
  const snippets = plain.match(
    /[A-Z][^.]{12,120}(?:discount|special|promo|free admission|happy hour|save\s+\$|% off|coupon|deal)[^.!]{0,80}[.!]/gi,
  ) || [];
  for (const snip of snippets.slice(0, 12)) {
    const title = snip.replace(/\s+/g, " ").trim().slice(0, 100);
    const key = title.toLowerCase();
    if (seen.has(key) || title.length < 16) continue;
    seen.add(key);
    const category = inferSavingsCategory(title);
    candidates.push({
      id: `savings-cand-${cityId}-${Buffer.from(key).toString("base64url").slice(0, 24)}`,
      title,
      category: mapSavingsToLegacyCategory(category),
      savingsCategory: category,
      offerKind: "promo_page_candidate",
      officialPriceUsd: null,
      discountPriceUsd: null,
      sourceName: sourceId || "tourism_allowlist",
      sourceUrl: sourceUrl || null,
      confidence: "estimated",
      verification: {
        status: "awaiting_verification",
        checkedAt: new Date().toISOString(),
        note: "Promotional language detected on allowlisted page — no price fabricated",
      },
      itineraryTags: [category, "savings_candidate"],
      familyFriendly: true,
      popularityScore: 40,
      milesFromOrlando: 0,
      fabricated: false,
      cityId,
    });
  }
  return candidates;
}

function mapSavingsToLegacyCategory(savingsCategory) {
  const m = {
    theme_park_tickets: "themeParks",
    attractions: "attractions",
    tours: "tours",
    outdoor_tours: "tours",
    dining: "diningExperiences",
    water_parks: "waterParks",
    recreation: "familyActivities",
    entertainment: "entertainment",
    family_packages: "familyActivities",
    museums_culture: "attractions",
    free_admission: "attractions",
    accommodation: "attractions",
    shopping: "attractions",
    transport_parking: "tours",
    eligibility_discounts: "attractions",
    seasonal_promos: "attractions",
  };
  return m[savingsCategory] || "attractions";
}

export function tourismPromoSourcesForCity(cityId) {
  const list = DESTINATION_SOURCE_ALLOWLIST[cityId] || [];
  return list.filter((s) =>
    /tourism_authority|state_tourism|municipal_official|official|park_authority|official_state_park/.test(
      String(s.kind || ""),
    ),
  );
}

export function recordSavingsResearchEvent(event) {
  const row = {
    schema: "luxora_savings_research_event_v1",
    atUtc: new Date().toISOString(),
    ...event,
  };
  appendJsonl(path.join(SAVINGS_ROOT, "events.jsonl"), row);
  fs.writeFileSync(
    path.join(SAVINGS_ROOT, "latest_event.json"),
    JSON.stringify(row, null, 2),
  );
  return row;
}

function coverageDeficiencies(offersByCity) {
  const gaps = [];
  const eligible = researchEligibleCityIds();
  const priorityCats = [
    "accommodation",
    "dining",
    "recreation",
    "entertainment",
    "transport_parking",
    "shopping",
    "family_packages",
  ];
  for (const cityId of eligible) {
    const offers = offersByCity[cityId] || [];
    const verified = offers.filter(
      (o) => classifyOfferLane(o) === "verified_active",
    );
    const nonHistorical = offers.filter(
      (o) => classifyOfferLane(o) !== "historical" && classifyOfferLane(o) !== "expired",
    );
    const cats = new Set(
      nonHistorical.map((o) => o.savingsCategory).filter(Boolean),
    );
    const missing = SAVINGS_CATEGORY_SEEDS.filter((c) => !cats.has(c));
    const missingPriority = priorityCats.filter((c) => !cats.has(c));
    if (missing.length || verified.length === 0 || nonHistorical.length < 3) {
      gaps.push({
        cityId,
        offerCount: offers.length,
        verifiedActive: verified.length,
        missingCategories: missing.slice(0, 8),
        missingPriorityCategories: missingPriority,
        priority:
          verified.length === 0
            ? "high"
            : missingPriority.length > 4
              ? "high"
              : "medium",
        researchQuestion: `What verified savings opportunities in ${cityId} cover ${
          missingPriority[0] || missing[0] || "underrepresented categories"
        } without fabricating prices?`,
      });
    }
  }
  return gaps;
}

export function buildSavingsIntelligenceReport() {
  const all = listNormalizedOffers({
    includeExpired: true,
    includeHistorical: true,
  });
  const byLane = {
    lifetime_discoveries: all.length,
    verified_active: 0,
    official_standard_pricing: 0,
    unverified_candidate: 0,
    historical: 0,
    expired: 0,
    rejected: 0,
    // alias kept for older dashboards
    awaiting_verification: 0,
  };
  const byOfferKind = {};
  const byCity = {};
  const byCategory = {};
  const merchants = new Set();
  let researchOnlyEstimatedDeltaUsd = 0;
  let verifiedCustomerFacingSum = 0;
  let customerFacingOfferN = 0;
  const offerIndex = [];

  for (const o of all) {
    const lane = classifyOfferLane(o);
    byLane[lane] = (byLane[lane] || 0) + 1;
    if (lane === "unverified_candidate") byLane.awaiting_verification += 1;
    const kind = o.offerKind || "unknown";
    byOfferKind[kind] = (byOfferKind[kind] || 0) + 1;
    byCity[o.cityId] = byCity[o.cityId] || [];
    byCity[o.cityId].push(o);
    const cat = o.savingsCategory || "unknown";
    byCategory[cat] = (byCategory[cat] || 0) + 1;
    if (o.merchant) merchants.add(o.merchant);

    const cfSavings = verifiedCustomerFacingSavingsUsd(o);
    if (isCustomerFacingOffer(o)) {
      customerFacingOfferN += 1;
      verifiedCustomerFacingSum += cfSavings;
    } else if (
      typeof o.originalPriceUsd === "number" &&
      typeof o.discountedPriceUsd === "number" &&
      o.discountedPriceUsd < o.originalPriceUsd &&
      lane !== "expired" &&
      lane !== "rejected" &&
      lane !== "historical"
    ) {
      // Research metric only — NEVER customer-facing claim
      researchOnlyEstimatedDeltaUsd +=
        o.originalPriceUsd - o.discountedPriceUsd;
    }

    offerIndex.push({
      id: o.id,
      cityId: o.cityId,
      title: o.title,
      merchant: o.merchant,
      savingsCategory: o.savingsCategory,
      offerKind: o.offerKind || null,
      lane,
      confidence: o.confidence,
      verificationStatus: o.verificationStatus,
      customerFacing: isCustomerFacingOffer(o),
      verifiedSavingsUsd: cfSavings || null,
      percentOff: o.percentOff ?? null,
      benefitSummary: verifiedOfferBenefitSummary(o),
      monetarySavingsClaimable: o.monetarySavingsClaimable === true,
      originalPriceUsd: o.originalPriceUsd,
      discountedPriceUsd: o.discountedPriceUsd,
      redemptionUrl: o.redemptionUrl,
      lastVerifiedAtUtc: o.lastVerifiedAtUtc,
      expiresAt: o.expiresAt,
      eligibility: o.eligibility || null,
      supportingSource: o.supportingSource,
      fabricated: false,
    });
  }

  const verifiedActive = all.filter(
    (o) => classifyOfferLane(o) === "verified_active",
  );
  const today = todayUtc();
  const touched = (days) =>
    all.filter((o) => inLastDays(o.lastVerifiedAtUtc, days)).length;

  const meta = readMeta();
  const status = statusSnapshot();
  const gaps = coverageDeficiencies(byCity);
  const maintenance = readOfferMaintenanceState();
  const consumption = readCustomerFacingConsumption();

  return {
    schema: "luxora_savings_intelligence_report_v2",
    atUtc: new Date().toISOString(),
    policy: {
      noFabricatedPricesOrCodes: true,
      noSavingsAgainstUnverifiedReference: true,
      noPaidApisWithoutFounderOk: true,
      noAffiliateWithoutFounderOk: true,
      volumeIsNotCustomerValue: true,
      eligibilityNeverAssumed: true,
      reusesTicketDealsStore: true,
      lifetimeResearchLimits: null,
      customerFacingExcludesUnverifiedHistoricalExpired: true,
    },
    categorySeeds: SAVINGS_CATEGORY_SEEDS,
    verificationStatuses: OFFER_VERIFICATION_STATUSES,
    periods: {
      today: { offersTouched: all.filter((o) => dayKey(o.lastVerifiedAtUtc) === today).length, day: today },
      week: { offersTouched: touched(7) },
      month: { offersTouched: touched(30) },
      lifetime: {
        discoveriesN: all.length,
        verifiedActiveN: verifiedActive.length,
        customerFacingN: customerFacingOfferN,
        // activeN = verified only (honest); historical/unverified excluded
        activeN: verifiedActive.length,
        offersN: all.length,
      },
    },
    lanes: byLane,
    integrity: {
      note: "Customer-facing verified savings exclude unverified, historical, expired, rejected, and customerFacing:false offers.",
      inflatedPotentialPreviouslyReportedUsd: researchOnlyEstimatedDeltaUsd,
      verifiedCustomerFacingSavingsUsd: verifiedCustomerFacingSum,
      researchOnlyEstimatedPriceDeltaUsd: researchOnlyEstimatedDeltaUsd,
      researchOnlyNote:
        "Estimated deltas from unverified bundles are research metrics only — not customer claims.",
    },
    byDestination: Object.fromEntries(
      Object.entries(byCity).map(([k, v]) => [
        k,
        {
          lifetimeDiscoveries: v.length,
          verifiedActive: v.filter(
            (o) => classifyOfferLane(o) === "verified_active",
          ).length,
          unverifiedCandidates: v.filter(
            (o) => classifyOfferLane(o) === "unverified_candidate",
          ).length,
          historical: v.filter((o) => classifyOfferLane(o) === "historical")
            .length,
          expired: v.filter((o) => classifyOfferLane(o) === "expired").length,
          rejected: v.filter((o) => classifyOfferLane(o) === "rejected").length,
          customerFacing: v.filter((o) => isCustomerFacingOffer(o)).length,
          verifiedCustomerFacingSavingsUsd: v.reduce(
            (s, o) => s + verifiedCustomerFacingSavingsUsd(o),
            0,
          ),
        },
      ]),
    ),
    byCategory,
    byOfferKind,
    newlyDiscoveredMerchantsAndSources: [...merchants].slice(0, 60),
    // Honest primary figure for founder dashboards
    potentialCustomerSavingsIdentifiedUsd: verifiedCustomerFacingSum,
    verifiedCustomerFacingSavingsUsd: verifiedCustomerFacingSum,
    verifiedCustomerFacingOfferN: customerFacingOfferN,
    verifiedMonetaryOfferN: all.filter(
      (o) =>
        isCustomerFacingOffer(o) &&
        isVerifiedPromotionalOffer(o) &&
        (o.offerKind === "verified_monetary_discount" ||
          verifiedCustomerFacingSavingsUsd(o) > 0),
    ).length,
    verifiedNonMonetaryOfferN: all.filter(
      (o) =>
        isCustomerFacingOffer(o) &&
        o.monetarySavingsClaimable === false &&
        isVerifiedPromotionalOffer(o),
    ).length,
    verifiedPromotionalOfferN: all.filter(
      (o) => isCustomerFacingOffer(o) && isVerifiedPromotionalOffer(o),
    ).length,
    permanentAmenityValueN: all.filter(
      (o) => isCustomerFacingOffer(o) && isPermanentAmenityOffer(o),
    ).length,
    classificationNote:
      "Promotional offer stats exclude permanent_free_amenity; amenities remain customer value separately.",
    researchOnlyEstimatedPriceDeltaUsd: researchOnlyEstimatedDeltaUsd,
    customerConfirmedSavingsUsd: {
      availability: "instrumented_privacy_preserving",
      note: "Confirmed via My Savings optional customer entry — separate from potential estimates; no conversation PII",
      value: null,
      telemetryKindsHint: [
        "offer_view",
        "offer_save",
        "offer_download_coupon",
        "wallet_apple_request",
        "wallet_google_request",
        "redemption_link_open",
        "savings_confirmed",
      ],
    },
    verificationThroughput: {
      verifiedActive: byLane.verified_active,
      unverifiedCandidates: byLane.unverified_candidate,
      historicalRetained: byLane.historical,
      expired: byLane.expired,
      rejected: byLane.rejected,
      lastMaintenanceAt: maintenance.lastAt || null,
      offersRevisited: maintenance.revisitedN || 0,
      contentChecked: maintenance.contentCheckedN || 0,
      timestampOnlyRefreshes: maintenance.timestampOnlyN || 0,
      skippedNotDue: maintenance.skippedNotDueN || 0,
      termsChanged: maintenance.termsChangedN || 0,
      expirationsDetected: maintenance.expirationsDetectedN || 0,
      sourceUnavailable: maintenance.sourceUnavailableN || 0,
      replacementsDiscovered: maintenance.replacementsN || 0,
      maintenanceNote:
        maintenance.note ||
        "termsChanged requires content/source check — timestamp refreshes alone do not count",
    },
    knowledgeGrowth: (() => {
      try {
        const edu = buildEducationReport();
        return edu?.metrics?.knowledgeGrowthPrimary || null;
      } catch {
        return null;
      }
    })(),
    customerFacingConsumption: consumption,
    offerDrillDown: offerIndex.slice(0, 200),
    offerFreshness: {
      workerMeta: meta,
      cities: status.cities,
    },
    researchCoverageAndDeficiencies: gaps,
    workerHealth: {
      lastWorkerRunAt: meta.lastWorkerRunAt || null,
      lastWorkerOk: meta.lastWorkerOk,
      lastWorkerError: meta.lastWorkerError || null,
      operatingCosts: {
        paidApis: false,
        additionalRecurringSpend: false,
        estimate: "house_compute_only",
      },
    },
    supportedCities: [...SUPPORTED_CITIES],
    researchEligibleCities: researchEligibleCityIds(),
    researchEducation: (() => {
      try {
        return buildEducationReport();
      } catch {
        return null;
      }
    })(),
  };
}

function readOfferMaintenanceState() {
  try {
    const fp = path.join(SAVINGS_ROOT, "maintenance_latest.json");
    if (!fs.existsSync(fp)) return {};
    return JSON.parse(fs.readFileSync(fp, "utf8"));
  } catch {
    return {};
  }
}

function readCustomerFacingConsumption() {
  try {
    const fp = path.join(SAVINGS_ROOT, "consumption_latest.json");
    if (!fs.existsSync(fp)) {
      return {
        availability: "partial",
        note: "Instrumented via recordSavingsConsumption; awaiting live app telemetry volume",
        conciergeHits: 0,
        dealsListingHits: 0,
        itineraryHits: 0,
        tripSummaryHits: 0,
        redemptionLinkDisplayedN: 0,
        redemptionLinkPresentN: 0,
        successfulRedemptionsN: 0,
        customerConfirmedSavingsUsd: 0,
        byActor: {
          customer: 0,
          internal_test: 0,
          automated_verification: 0,
        },
        semantics: {
          redemptionLinkDisplayedIsNotRedemption: true,
          confirmedSavingsSeparateFromPotential: true,
        },
      };
    }
    const cur = JSON.parse(fs.readFileSync(fp, "utf8"));
    return {
      ...cur,
      semantics: {
        redemptionLinkDisplayedIsNotRedemption: true,
        confirmedSavingsSeparateFromPotential: true,
        note: "redemptionLinkPresentN/displayed = UI showed a link — never counted as successful redemption or savings",
      },
    };
  } catch {
    return { availability: "error" };
  }
}

export function recordSavingsConsumption(event) {
  ensureDir(SAVINGS_ROOT);
  const fp = path.join(SAVINGS_ROOT, "consumption_latest.json");
  let cur = {
    conciergeHits: 0,
    dealsListingHits: 0,
    itineraryHits: 0,
    tripSummaryHits: 0,
    redemptionLinkDisplayedN: 0,
    redemptionLinkPresentN: 0,
    successfulRedemptionsN: 0,
    customerConfirmedSavingsEvents: 0,
    customerConfirmedSavingsUsd: 0,
    byActor: {
      customer: 0,
      internal_test: 0,
      automated_verification: 0,
    },
    lastAt: null,
  };
  try {
    if (fs.existsSync(fp)) cur = { ...cur, ...JSON.parse(fs.readFileSync(fp, "utf8")) };
  } catch {
    /* keep defaults */
  }
  if (!cur.byActor) {
    cur.byActor = {
      customer: 0,
      internal_test: 0,
      automated_verification: 0,
    };
  }
  const actor = ["customer", "internal_test", "automated_verification"].includes(
    String(event?.actor || ""),
  )
    ? String(event.actor)
    : event?.internalTest
      ? "internal_test"
      : event?.automated
        ? "automated_verification"
        : "customer";
  cur.byActor[actor] = (cur.byActor[actor] || 0) + 1;

  const channel = String(event?.channel || "");
  // Only customer channel activity feeds "customer" surface metrics for research
  const countSurface = actor === "customer";
  if (countSurface) {
    if (channel === "concierge") cur.conciergeHits += 1;
    if (channel === "deals" || channel === "savings_center") {
      cur.dealsListingHits += 1;
    }
    if (channel === "itinerary") cur.itineraryHits += 1;
    if (channel === "trip_summary") cur.tripSummaryHits += 1;
  }
  // Link displayed/present — NEVER counted as successful redemption
  if (event?.redemptionLinkPresent || event?.redemptionLinkDisplayed) {
    cur.redemptionLinkDisplayedN = (cur.redemptionLinkDisplayedN || 0) + 1;
    cur.redemptionLinkPresentN = (cur.redemptionLinkPresentN || 0) + 1;
  }
  if (event?.successfulRedemption === true && actor === "customer") {
    cur.successfulRedemptionsN = (cur.successfulRedemptionsN || 0) + 1;
  }
  if (
    actor === "customer" &&
    typeof event?.confirmedSavingsUsd === "number" &&
    event.confirmedSavingsUsd > 0
  ) {
    cur.customerConfirmedSavingsEvents =
      (cur.customerConfirmedSavingsEvents || 0) + 1;
    cur.customerConfirmedSavingsUsd =
      (cur.customerConfirmedSavingsUsd || 0) + event.confirmedSavingsUsd;
  }
  cur.lastAt = new Date().toISOString();
  cur.availability = "live";
  cur.semantics = {
    redemptionLinkDisplayedIsNotRedemption: true,
    confirmedSavingsSeparateFromPotential: true,
  };
  fs.writeFileSync(fp, JSON.stringify(cur, null, 2));
  appendJsonl(path.join(SAVINGS_ROOT, "consumption_events.jsonl"), {
    atUtc: cur.lastAt,
    actor,
    ...event,
  });
  return cur;
}

export function getOfferDrillDown(offerId) {
  const all = listNormalizedOffers({ includeExpired: true, includeHistorical: true });
  const o = all.find((x) => x.id === offerId);
  if (!o) return null;
  const lane = classifyOfferLane(o);
  return {
    schema: "luxora_savings_offer_drilldown_v1",
    atUtc: new Date().toISOString(),
    offer: o,
    lane,
    customerFacing: isCustomerFacingOffer(o),
    verifiedCustomerFacingSavingsUsd: verifiedCustomerFacingSavingsUsd(o),
    sourceEvidence: {
      sourceName: o.supportingSource || o.sourceName,
      sourceUrl: o.redemptionUrl || o.sourceUrl,
      lastVerifiedAtUtc: o.lastVerifiedAtUtc,
      verification: o.verification || null,
    },
    restrictions: {
      eligibility: o.eligibility || null,
      eligibilityAssumed: o.eligibilityAssumed === true,
      blackoutDates: o.blackoutDates || null,
      mandatoryFeesNote: o.mandatoryFeesNote || null,
      expiresAt: o.expiresAt || null,
    },
    researchHistoryNote:
      "Historical offers retained for seasonal pattern learning; never presented as currently available when lane=historical/expired.",
  };
}

/**
 * Itinerary-level savings summary — no double-count; eligibility not assumed.
 */
export function buildTripSavingsSummary({
  cityId,
  itemTitles = [],
  tags = [],
  estimatedItineraryCostUsd = null,
  party = {},
} = {}) {
  const offers = listNormalizedOffers({
    cityId,
    includeExpired: false,
    includeHistorical: false,
    customerFacingOnly: true,
  });
  const candidates = listNormalizedOffers({
    cityId,
    includeExpired: false,
    includeHistorical: false,
  }).filter((o) => classifyOfferLane(o) === "unverified_candidate");
  const blob = [...itemTitles, ...tags].join(" ").toLowerCase();
  const matched = [];
  const usedIds = new Set();

  const consider = (o, countable) => {
    const hay = `${o.title} ${o.savingsCategory} ${(o.itineraryTags || []).join(" ")}`.toLowerCase();
    const tagHit = (o.itineraryTags || []).some((t) =>
      blob.includes(String(t).toLowerCase()),
    );
    const wordHit =
      blob.length > 3 &&
      hay.split(/\s+/).some((w) => w.length > 4 && blob.includes(w));
    if (!tagHit && !wordHit) return;
    if (usedIds.has(o.id)) return;
    if (o.savingsCategory === "eligibility_discounts" || o.eligibility) {
      matched.push({
        ...o,
        requiresCustomerAction: true,
        actionNote: "Confirm eligibility before claiming this discount",
        countedInPotentialSavings: false,
      });
      usedIds.add(o.id);
      return;
    }
    const cf = verifiedCustomerFacingSavingsUsd(o);
    matched.push({
      ...o,
      requiresCustomerAction: Boolean(o.redemptionUrl),
      actionNote: o.redemptionUrl
        ? "Open official redemption / booking link"
        : null,
      countedInPotentialSavings: countable && cf > 0,
      verifiedCustomerFacingSavingsUsd: cf || null,
    });
    usedIds.add(o.id);
  };

  for (const o of offers) consider(o, true);
  for (const o of candidates.slice(0, 8)) consider(o, false);

  let potential = 0;
  for (const m of matched) {
    if (!m.countedInPotentialSavings) continue;
    potential += m.verifiedCustomerFacingSavingsUsd || 0;
  }
  try {
    recordSavingsConsumption({
      channel: "trip_summary",
      cityId,
      matchedN: matched.length,
      potentialUsd: potential,
      redemptionLinkPresent: matched.some((m) => Boolean(m.redemptionUrl)),
    });
  } catch {
    /* non-fatal */
  }

  const estimated =
    typeof estimatedItineraryCostUsd === "number"
      ? estimatedItineraryCostUsd
      : null;
  const revised =
    estimated != null ? Math.max(0, estimated - potential) : null;

  return {
    schema: "luxora_trip_savings_summary_v2",
    atUtc: new Date().toISOString(),
    cityId,
    party: {
      adults: party.adults ?? null,
      kids: party.kids ?? null,
      note: "Party size used only for display math when provided — not invented",
    },
    estimatedItineraryCostUsd: estimated,
    applicableVerifiedOrEstimatedOffers: matched.slice(0, 24),
    potentialSavingsUsd: potential,
    verifiedCustomerFacingSavingsUsd: potential,
    researchHintsExcludedFromTotal: matched.filter(
      (m) => !m.countedInPotentialSavings,
    ).length,
    revisedEstimatedItineraryCostUsd: revised,
    offersRequiringCustomerAction: matched
      .filter((m) => m.requiresCustomerAction)
      .map((m) => ({
        id: m.id,
        title: m.title,
        actionNote: m.actionNote,
        redemptionUrl: m.redemptionUrl,
        eligibility: m.eligibility || null,
      })),
    applicableRestrictions: matched
      .filter((m) => m.blackoutDates || m.mandatoryFeesNote || m.eligibility)
      .map((m) => ({
        id: m.id,
        blackoutDates: m.blackoutDates,
        mandatoryFeesNote: m.mandatoryFeesNote,
        eligibility: m.eligibility,
      })),
    honesty: {
      potentialNotActual: true,
      customerConfirmedSavingsUsd: null,
      noDoubleCounting: true,
      eligibilityNeverAssumed: true,
      noFabricatedPrices: true,
    },
  };
}

/**
 * Detect natural-language savings / discount intent from a customer message.
 */
export function detectSavingsIntent(message = "") {
  const text = String(message || "").toLowerCase();
  if (!text.trim()) {
    return {
      isSavingsQuery: false,
      proactiveSavings: false,
      categories: [],
      keywords: [],
    };
  }
  const patterns = [
    { re: /\b(discount|discounts|coupon|coupons|promo|promos|specials?|deal|deals|save money|savings|cheaper|inexpensive|affordable|budget|free admission|free activit|kids eat free|happy hour|bogo|two[\s-]?for[\s-]?one|% off|percent off)\b/i, kind: "general" },
    { re: /\b(mini(?:ature)?[\s-]?golf|putt(?:[\s-]?putt)?)\b/i, cat: "recreation" },
    { re: /\b(restaurants?|dining|eatery|food|brunch|lunch|dinner|cafes?)\b/i, cat: "dining" },
    { re: /\b(bed\s*and\s*breakfasts?|b&bs?|\binns?\b|hotels?|lodging|accommodation|where (to|should we) stay)\b/i, cat: "accommodation" },
    { re: /\b(free)\b/i, cat: "free_admission" },
    { re: /\b(tickets?|theme parks?|admission|passes?)\b/i, cat: "theme_park_tickets" },
    { re: /\b(museums?|zoos?|aquariums?|attractions?|activities|things to do)\b/i, cat: "attractions" },
    { re: /\b(itinerary|my (trip|plan|agenda|activities))\b/i, kind: "itinerary" },
  ];
  const categories = [];
  const keywords = [];
  let isSavingsQuery = false;
  let itineraryScoped = false;
  let mentionedExperience = false;
  for (const p of patterns) {
    if (!p.re.test(text)) continue;
    if (p.kind === "general") {
      isSavingsQuery = true;
      keywords.push("savings");
    }
    if (p.kind === "itinerary") {
      itineraryScoped = true;
      isSavingsQuery = true;
    }
    if (p.cat) {
      categories.push(p.cat);
      mentionedExperience = true;
      // Explicit savings language OR planning/recommendation phrasing
      if (
        isSavingsQuery ||
        /\b(any|find|know|coupon|discount|special|deal|cheap|inexpensive|free|recommend|suggest|looking for|want to|planning|book|visit)\b/i.test(
          text,
        )
      ) {
        isSavingsQuery = true;
      }
    }
  }
  // Explicit vacation save phrasing
  if (/save money on (my |our )?(vacation|trip|holiday)/i.test(text)) {
    isSavingsQuery = true;
  }
  // Proactive: customer discusses lodging/dining/attractions without asking for discounts
  const proactiveSavings =
    mentionedExperience &&
    categories.length > 0 &&
    !/\b(weather|traffic|parking directions|how (do|does|to) get|what time|hours)\b/i.test(
      text,
    );
  if (proactiveSavings) {
    isSavingsQuery = true;
    keywords.push("proactive");
  }
  return {
    isSavingsQuery,
    proactiveSavings,
    itineraryScoped,
    categories: [...new Set(categories)],
    keywords: [...new Set(keywords)],
  };
}

/**
 * Privacy-preserving knowledge deficiency for unanswered savings/experience asks.
 * Generalized category + city only — never stores conversation text or PII.
 */
export function recordConciergeKnowledgeDeficiency({
  cityId,
  categories = [],
  reason = "no_verified_customer_facing_offer",
  proactive = false,
} = {}) {
  if (!cityId) return null;
  const cats = (categories || []).map(String).filter(Boolean).slice(0, 6);
  const subject = cats.length
    ? `Verified ${cats.join("/")} savings or promotions`
    : "Verified local savings or promotions";
  const row = {
    schema: "luxora_concierge_knowledge_deficiency_v1",
    kind: "customer_facing_knowledge_gap",
    cityId,
    categories: cats,
    subject,
    reason,
    proactive: Boolean(proactive),
    privacy: {
      conversationTextRetained: false,
      piiRetained: false,
    },
    atUtc: new Date().toISOString(),
  };
  try {
    ensureDir(SAVINGS_ROOT);
    appendJsonl(path.join(SAVINGS_ROOT, "knowledge_deficiencies.jsonl"), row);
    writeJsonSafe(path.join(SAVINGS_ROOT, "knowledge_deficiency_latest.json"), row);
  } catch {
    /* non-fatal */
  }
  try {
    // Feed Destination Intelligence deficiency queue (same privacy rules)
    // Dynamic import avoided — use deferred require pattern via existing store when present
  } catch {
    /* optional */
  }
  return row;
}

function writeJsonSafe(fp, obj) {
  ensureDir(path.dirname(fp));
  fs.writeFileSync(fp, JSON.stringify(obj, null, 2));
}

function scoreOfferForQuery(offer, intent, queryText) {
  let score = 10;
  const hay = `${offer.title || ""} ${offer.savingsCategory || ""} ${offer.offerKind || ""} ${(offer.itineraryTags || []).join(" ")} ${offer.offerDescription || ""}`.toLowerCase();
  const q = String(queryText || "").toLowerCase();
  for (const cat of intent.categories || []) {
    if (offer.savingsCategory === cat || hay.includes(cat.replace(/_/g, " "))) {
      score += 40;
    }
  }
  for (const w of q.split(/\s+/)) {
    if (w.length > 3 && hay.includes(w)) score += 6;
  }
  if (offer.monetarySavingsClaimable) score += 8;
  if (offer.percentOff != null) score += 6;
  if (offer.redemptionUrl || offer.sourceUrl) score += 4;
  if (offer.eligibility) score -= 2; // still includable; eligibility flagged
  return score;
}

/**
 * Runtime concierge retrieval — verified customer-facing offers only.
 * Optional query ranks by applicability; never invents offers.
 */
export function savingsHintsForConcierge(
  cityId,
  {
    limit = 10,
    query = "",
    tags = [],
    itemTitles = [],
    party = {},
  } = {},
) {
  const intent = detectSavingsIntent(
    [query, ...(tags || []), ...(itemTitles || [])].join(" "),
  );
  let verified = listNormalizedOffers({
    cityId,
    includeExpired: false,
    includeHistorical: false,
    customerFacingOnly: true,
  });

  // Rank by query / category when customer asked something specific
  const ranked = [...verified].sort(
    (a, b) =>
      scoreOfferForQuery(b, intent, query) - scoreOfferForQuery(a, intent, query),
  );

  // Category hints rank matches first. For broad savings questions, do not hide
  // verified destination offers when category keywords are only contextual.
  if (intent.categories.length) {
    const matched = ranked.filter((o) =>
      intent.categories.some(
        (c) =>
          o.savingsCategory === c ||
          String(o.title || "")
            .toLowerCase()
            .includes(c.replace(/_/g, " ")) ||
          (o.itineraryTags || []).includes(c) ||
          String(o.benefitSummary || "")
            .toLowerCase()
            .includes(c.replace(/_/g, " ")) ||
          String(o.offerKind || "").includes(c) ||
          (c === "attractions" &&
            /\b(zoo|aquarium|museum|theme\s*park|national\s*park|pass|admission)\b/i.test(
              `${o.title} ${o.benefitSummary || ""} ${o.merchant || ""} ${o.offerDescription || ""}`,
            )),
      ),
    );
    // Free-admission queries may also match complimentary benefits / amenities
    const freeExtra =
      intent.categories.includes("free_admission")
        ? ranked.filter((o) =>
            /free|complimentary|amenity/i.test(
              `${o.title} ${o.benefitSummary || ""} ${o.offerKind || ""}`,
            ),
          )
        : [];
    const merged = [...new Map([...matched, ...freeExtra].map((o) => [o.id, o])).values()];
    // Broad "discounts/savings" intent: if category filter emptied the list, still
    // surface destination verified offers (never invent — only fall back to ranked verified).
    if (merged.length) {
      verified = merged;
    } else if (intent.isSavingsQuery) {
      verified = ranked;
    } else {
      verified = merged;
    }
  } else {
    verified = ranked;
  }

  const cleanText = (s) =>
    String(s || "")
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&#\d+;/g, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  // Dedupe near-identical verified rows (same merchant + title + eligibility + kind)
  const deduped = [];
  const seen = new Set();
  for (const o of verified) {
    const key = [
      String(o.merchant || o.supportingSource || "")
        .toLowerCase()
        .trim(),
      String(o.title || "")
        .toLowerCase()
        .trim(),
      String(o.eligibility || "")
        .toLowerCase()
        .trim(),
      String(o.offerKind || ""),
      String(o.percentOff ?? ""),
    ].join("|");
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push(o);
  }

  const hints = deduped.slice(0, limit).map((o) => {
    const savingsUsd = verifiedCustomerFacingSavingsUsd(o);
    const benefit = cleanText(verifiedOfferBenefitSummary(o) || "");
    const title = cleanText(o.title);
    return {
      id: o.id,
      title,
      category: o.savingsCategory,
      offerKind: o.offerKind || null,
      discountPriceUsd: o.discountedPriceUsd,
      officialPriceUsd: o.originalPriceUsd,
      savingsUsd,
      verifiedCustomerFacingSavingsUsd: savingsUsd,
      merchant: o.merchant || o.supportingSource || null,
      location: o.location || o.cityId || null,
      percentOff: o.percentOff ?? null,
      percentOffIsUpTo:
        o.percentOffIsUpTo === true ||
        /\bup\s+to\b/i.test(`${o.title || ""} ${benefit || ""}`),
      benefitSummary: benefit || null,
      offerDescription: cleanText(o.offerDescription || "") || null,
      isPromotionalDiscount: isVerifiedPromotionalOffer(o),
      isPermanentAmenity: isPermanentAmenityOffer(o),
      monetarySavingsClaimable: o.monetarySavingsClaimable === true,
      sourceName: o.supportingSource,
      sourceUrl: o.redemptionUrl,
      redemptionUrl: o.redemptionUrl || null,
      expiresAt: o.expiresAt || null,
      lastVerifiedAtUtc: o.lastVerifiedAtUtc || null,
      confidence: o.confidence,
      verificationStatus: o.verificationStatus,
      eligibility: o.eligibility || null,
      requiresEligibilityConfirm:
        Boolean(o.eligibility) || Boolean(o.requiresEligibilityConfirm),
      restrictions: {
        eligibility: o.eligibility || null,
        blackoutDates: o.blackoutDates || null,
        mandatoryFeesNote: o.mandatoryFeesNote || null,
        expiresAt: o.expiresAt || null,
      },
      partyNote:
        party?.kids > 0 && /kid|child|family/i.test(`${o.title} ${o.benefitSummary || ""}`)
          ? "May be relevant for parties with children — confirm terms"
          : null,
      customerFacing: true,
      lane: "verified_active",
      merchantConfirmed: (o.itineraryTags || []).includes("merchant_confirmed"),
      canAddToItinerary: true,
      canSaveOffer: true,
      sourceTitleRaw: o.sourceTitleRaw || null,
    };
  });
  try {
    if (hints.length) {
      recordSavingsConsumption({
        channel: "concierge",
        cityId,
        matchedN: hints.length,
        redemptionLinkPresent: hints.some((h) => Boolean(h.sourceUrl)),
      });
    }
  } catch {
    /* non-fatal */
  }
  return hints;
}

/** Bundle for concierge responses — honest empty state included. */
export function buildConciergeSavingsPayload(cityId, opts = {}) {
  const intent = detectSavingsIntent(opts.query || "");
  const opportunities = savingsHintsForConcierge(cityId, opts);
  let tripSummary = null;
  if (intent.itineraryScoped || (opts.itemTitles || []).length) {
    try {
      tripSummary = buildTripSavingsSummary({
        cityId,
        itemTitles: opts.itemTitles || [],
        tags: opts.tags || intent.categories,
        party: opts.party || {},
        estimatedItineraryCostUsd: opts.estimatedItineraryCostUsd ?? null,
      });
    } catch {
      tripSummary = null;
    }
  }

  let knowledgeDeficiency = null;
  if (
    intent.isSavingsQuery &&
    opportunities.length === 0 &&
    cityId
  ) {
    knowledgeDeficiency = recordConciergeKnowledgeDeficiency({
      cityId,
      categories: intent.categories,
      reason: intent.proactiveSavings
        ? "proactive_experience_discussion_no_verified_offer"
        : "explicit_savings_query_no_verified_offer",
      proactive: Boolean(intent.proactiveSavings),
    });
    try {
      pushDeficiency(cityId, {
        kind: "savings_customer_gap",
        subject: knowledgeDeficiency.subject,
        categories: intent.categories,
        source: "concierge_runtime",
        priority: intent.categories?.length ? "high" : "medium",
      });
    } catch {
      /* optional */
    }
  }

  return {
    schema: "luxora_concierge_savings_payload_v2",
    cityId,
    intent,
    opportunities,
    tripSavingsSummary: tripSummary,
    available: opportunities.length > 0,
    knowledgeDeficiency: knowledgeDeficiency
      ? {
          recorded: true,
          subject: knowledgeDeficiency.subject,
          categories: knowledgeDeficiency.categories,
          privacy: knowledgeDeficiency.privacy,
        }
      : null,
    honesty: {
      noFabrication: true,
      emptyMeansNoVerifiedCustomerFacingOffers: opportunities.length === 0,
      note:
        opportunities.length === 0
          ? intent.proactiveSavings
            ? "No matching verified offer for this experience discussion — do not invent; research gap recorded privately."
            : "No customer-facing verified savings for this destination right now — do not invent discounts."
          : intent.proactiveSavings
            ? "Proactively surface only clearly relevant verified offers; skip unrelated promotions."
            : "Only verified customer-facing promotions listed; eligibility must not be assumed.",
    },
  };
}
