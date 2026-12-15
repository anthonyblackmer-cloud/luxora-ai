/**
 * Promo extraction + typed verification for Savings Intelligence.
 * Never invents reference prices or monetary savings.
 * A verified offer may be %/complimentary/package without a $ delta.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inferSavingsCategory } from "./savings_categories.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "../../..");
const LEARN_ROOT = path.join(
  REPO,
  ".local-luxora-server",
  "intelligence",
  "savings",
  "research_education",
);

/** Offer shapes that can be verified without fabricating a second dollar price. */
export const VERIFIED_OFFER_KINDS = Object.freeze([
  "verified_monetary_discount", // both prices stated, discount < official
  "verified_percentage_discount", // e.g. 20% off / up to 50% off on official page
  "verified_complimentary_benefit", // promotional complimentary: free admission / kids eat free (time-bound or promo)
  "verified_promotional_package", // stay 3 pay 2, BOGO, package language
  "verified_selection_dependent", // value depends on dates/party — terms verified, $ not claimed
  "eligibility_restricted_offer", // military / resident / senior / etc. — never assume customer qualifies
  "permanent_free_amenity", // permanently free parking/wifi/etc. — customer value, NOT a promotional discount
  "free_experience", // free tour / free attraction experience (often permanent or always-on)
  "official_standard_pricing", // gate price only — NOT a discount
  "unverified_promotional_candidate",
]);

/** Kinds that count as promotional / discount offers for stats (excludes amenities + standard pricing). */
export const PROMOTIONAL_OFFER_KINDS = Object.freeze([
  "verified_monetary_discount",
  "verified_percentage_discount",
  "verified_complimentary_benefit",
  "verified_promotional_package",
  "verified_selection_dependent",
  "eligibility_restricted_offer",
  "free_experience",
]);

export function isPromotionalOfferKind(kind) {
  return PROMOTIONAL_OFFER_KINDS.includes(String(kind || ""));
}

export function isCustomerValueKind(kind) {
  const k = String(kind || "");
  return isPromotionalOfferKind(k) || k === "permanent_free_amenity";
}

/** Seed terminology — workers may learn and persist additional terms. */
export const PROMO_TERMINOLOGY_SEEDS = Object.freeze([
  "special offer",
  "specials",
  "coupon",
  "package",
  "packages",
  "stay three nights pay for two",
  "stay 3 get 1 free",
  "early booking",
  "early bird",
  "midweek special",
  "kids eat free",
  "children eat free",
  "two for one",
  "buy one get one",
  "bogo",
  "free admission",
  "free entry",
  "free night",
  "complimentary",
  "happy hour",
  "resident discount",
  "local discount",
  "florida resident",
  "seasonal special",
  "limited time",
  "% off",
  "percent off",
  "save $",
]);

function ensureDir(p) {
  fs.mkdirSync(p, { recursive: true });
}

function stripHtml(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Customer-facing title: strip HTML chrome while preserving source evidence separately.
 * Never invents merchants, prices, or promo terms.
 */
export function cleanCustomerFacingTitle(raw, { fallback = "Verified offer" } = {}) {
  let t = String(raw || "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&mdash;|&#8212;/gi, "—")
    .replace(/&ndash;|&#8211;/gi, "–")
    .replace(/&#\d+;/g, " ")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  // Drop leading truncated word fragments (not meaningful words like "up to")
  t = t.replace(/^(?!up\b)[a-z]{1,2}\s+/i, "");
  // Collapse noisy nav crumbs
  t = t
    .replace(/\b(learn more|things to do|skip to|menu|sign in|log in)\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  // Prefer a compact verified benefit when % / FREE is present anywhere in the line
  const pct = t.match(/\b(?:up\s+to\s+)?(\d{1,2})\s*%\s*off\b/i);
  if (pct) {
    t = /up\s+to/i.test(pct[0]) ? `up to ${pct[1]}% off` : `${pct[1]}% off`;
  } else {
    const free = t.match(/\bfree\s+(parking|admission|wifi|wi-?fi|entry)\b/i);
    if (free) {
      t = `FREE ${free[1]}`.replace(/wi-?fi/i, "WiFi");
    } else {
      // Prefer text before em-dash chrome dump when left side is a clean benefit
      const dash = t.split(/\s+[—–-]\s+/);
      if (
        dash.length >= 2 &&
        dash[0].trim().length >= 6 &&
        dash[0].trim().length <= 80
      ) {
        const left = dash[0].trim();
        if (
          /up to|free |off|admission|discount|special|pass|parking|wifi/i.test(
            left,
          )
        ) {
          t = left;
        }
      }
    }
  }
  if (t.length < 4) return fallback;
  if (t.length > 90) t = `${t.slice(0, 87).trim()}…`;
  return t;
}

function loadLearnedTerminology() {
  try {
    const fp = path.join(LEARN_ROOT, "learned_terminology.json");
    if (!fs.existsSync(fp)) return [];
    const j = JSON.parse(fs.readFileSync(fp, "utf8"));
    return Array.isArray(j.terms) ? j.terms.map(String) : [];
  } catch {
    return [];
  }
}

export function persistLearnedTerminology(terms = []) {
  ensureDir(LEARN_ROOT);
  const prev = loadLearnedTerminology();
  const set = new Set([...prev, ...terms].map((t) => t.toLowerCase().trim()).filter(Boolean));
  const out = {
    schema: "luxora_savings_learned_terminology_v1",
    updatedAt: new Date().toISOString(),
    seeds: [...PROMO_TERMINOLOGY_SEEDS],
    terms: [...set].sort(),
  };
  fs.writeFileSync(
    path.join(LEARN_ROOT, "learned_terminology.json"),
    JSON.stringify(out, null, 2),
  );
  return out;
}

export function activePromoTerminology() {
  return [...new Set([...PROMO_TERMINOLOGY_SEEDS, ...loadLearnedTerminology()])];
}

/**
 * Extract structured promotional claims from official/allowlisted HTML.
 * Does not invent dollar amounts when only % / complimentary language exists.
 */
export function extractVerifiedPromoClaims(html, { cityId, sourceId, sourceUrl, merchant } = {}) {
  const plain = stripHtml(html);
  if (plain.length < 40) return [];
  const claims = [];
  const seen = new Set();
  const push = (claim) => {
    const key = `${claim.offerKind}|${claim.title}`.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    claims.push(claim);
  };

  const ELIG_RE =
    /florida\s+(?:resident|educators?)|active\s+florida\s+educators?|educators?|teachers?|military|senior\s+pass|access\s+pass|golden\s+age(?:\s+pass)?|golden\s+access(?:\s+pass)?|america\s+the\s+beautiful|interagency\s+(?:senior|access)\s+pass|holders?\s+of\s+the\s+[^.]{0,40}pass|pass\s+holders?|membership(?:\s+card)?|members?|senior|student|aaa|local\s+resident|ny[c]?\s+resident|us\s+citizens?(?:\s+and\s+residents)?|fee[-\s]?free\s+dates?|children?\s+under\s+\d+|kids?\s+under\s+\d+|resident/i;

  function detectEligibility(ctx, { forPercentDiscount = false } = {}) {
    const text = String(ctx || "");
    // Prefer pass-holder eligibility when a % discount is tied to passes
    if (
      forPercentDiscount &&
      /(?:golden\s+age|golden\s+access|senior\s+pass|access\s+pass|interagency|america\s+the\s+beautiful|pass\s+holders?|holders?\s+of\s+the)/i.test(
        text,
      )
    ) {
      if (/golden\s+age|senior\s+pass|interagency\s+senior/i.test(text)) {
        return "Senior / Golden Age Pass";
      }
      if (/golden\s+access|access\s+pass|interagency\s+access/i.test(text)) {
        return "Access Pass";
      }
      return "NPS pass holder";
    }
    if (/fee[-\s]?free\s+dates?/i.test(text) && /free\s+admission|entrance\s+fee/i.test(text)) {
      return "NPS entrance fee-free dates (US citizens/residents)";
    }
    const eligMatch = text.match(ELIG_RE);
    if (!eligMatch) return null;
    let eligibility = eligMatch[0].replace(/\s+/g, " ").trim();
    if (/golden\s+age|senior\s+pass|interagency\s+senior/i.test(eligibility)) {
      eligibility = "Senior / Golden Age Pass";
    } else if (/golden\s+access|access\s+pass|interagency\s+access/i.test(eligibility)) {
      eligibility = "Access Pass";
    } else if (/america\s+the\s+beautiful|pass\s+holders?|holders?\s+of/i.test(eligibility)) {
      eligibility = "NPS pass holder";
    } else if (/us\s+citizens?/i.test(eligibility) && /fee[-\s]?free|free admission/i.test(text)) {
      eligibility = "NPS entrance fee-free dates (US citizens/residents)";
    } else if (/florida\s+educators?|active\s+florida\s+educators?|educators?|teachers?/i.test(eligibility) ||
      /florida\s+educators?|active\s+prek|school\s+id/i.test(text)) {
      eligibility = "Florida educators (school ID)";
    } else if (/membership|members?/i.test(eligibility)) {
      eligibility = "Members";
    }
    return eligibility;
  }

  // Percentage discounts — capture stated % and preserve "up to" qualification
  const pctRe =
    /(?:(up\s+to)\s+)?(\d{1,2})\s*%\s*(?:off|discount)|save\s+(?:(up\s+to)\s+)?(\d{1,2})\s*%|(\d{1,2})\s*percent\s+off/gi;
  let m;
  while ((m = pctRe.exec(plain)) !== null) {
    const pct = Number(m[2] || m[4] || m[5]);
    if (!Number.isFinite(pct) || pct < 5 || pct > 80) continue;
    // Wider window so "holders of the Golden Age Pass" after the % is captured
    const ctx = plain.slice(Math.max(0, m.index - 80), m.index + m[0].length + 140).trim();
    // Reject national retail/ad inventory scraped from local news pages
    if (
      /zenni|frame styles|laser device|fda-cleared|soap opera|mattress|coupon codes?\s+for\s+amazon/i.test(
        ctx,
      )
    ) {
      continue;
    }
    const upTo =
      Boolean(m[1] || m[3]) ||
      /\bup\s+to\b/i.test(plain.slice(Math.max(0, m.index - 12), m.index + 8));
    const eligibility = detectEligibility(ctx, { forPercentDiscount: true });
    const kind = eligibility
      ? "eligibility_restricted_offer"
      : "verified_percentage_discount";
    const pctLabel = upTo ? `up to ${pct}% off` : `${pct}% off`;
    const eligSuffix = eligibility ? ` (${eligibility})` : "";
    push({
      offerKind: kind,
      verificationStatus: "verified_active",
      confidence: "verified",
      percentOff: pct,
      percentOffIsUpTo: upTo,
      officialPriceUsd: null,
      discountPriceUsd: null,
      verifiedSavingsUsd: null,
      monetarySavingsClaimable: false,
      isPromotionalDiscount: true,
      title: cleanCustomerFacingTitle(`${pctLabel}${eligSuffix}`),
      offerDescription: ctx.slice(0, 220),
      evidenceSnippet: ctx.slice(0, 220),
      sourceTitleRaw: `${pctLabel} — ${ctx.slice(0, 70)}`.slice(0, 100),
      savingsCategory: eligibility
        ? "eligibility_discounts"
        : inferSavingsCategory(ctx),
      eligibility,
      requiresEligibilityConfirm: Boolean(eligibility),
    });
  }

  // Complimentary / free benefits — distinguish permanent amenities vs promotional
  const freeRe =
    /\b((?:kids|children)\s+eat\s+free|free\s+(?:admission|entry|night|appetizer|dessert|parking|wifi|wi-?fi|child|kid|tour|guided\s+tour|experience)|complimentary\s+(?:admission|entry|night|breakfast|parking|wifi|wi-?fi|appetizer|dessert|upgrade)|buy\s+one\s+get\s+one(?:\s+free)?|two[- ]for[- ]one|2\s*for\s*1|bogo)\b/gi;
  while ((m = freeRe.exec(plain)) !== null) {
    const phrase = m[1].replace(/\s+/g, " ").trim();
    // Reject vague "complimentary [service]" without a free product/night/admission/amenity
    if (
      /^complimentary\s+/i.test(phrase) &&
      !/admission|entry|night|breakfast|parking|wifi|wi-?fi|appetizer|dessert|upgrade/i.test(
        phrase,
      )
    ) {
      continue;
    }
    const ctx = plain.slice(Math.max(0, m.index - 80), m.index + m[0].length + 140).trim();
    if (/vacation planning|planning assistance|newsletter|sign up|subscribe/i.test(ctx)) {
      continue;
    }
    const isPackage = /buy one|two.for.one|bogo|2\s*for\s*1/i.test(phrase);
    const isPermanentAmenity =
      /\b(?:free|complimentary)\s+(?:parking|wifi|wi-?fi)\b/i.test(phrase) &&
      !/\b(?:promo|promotion|special|limited|today|this week|seasonal)\b/i.test(ctx);
    const isFreeExperience =
      /\bfree\s+(?:tour|guided\s+tour|experience)\b/i.test(phrase);
    const eligibility = detectEligibility(ctx);
    let kind = "verified_complimentary_benefit";
    if (isPackage) kind = "verified_promotional_package";
    else if (isPermanentAmenity) kind = "permanent_free_amenity";
    else if (isFreeExperience) kind = "free_experience";
    else if (eligibility) kind = "eligibility_restricted_offer";
    push({
      offerKind: kind,
      verificationStatus: "verified_active",
      confidence: "verified",
      percentOff: null,
      percentOffIsUpTo: false,
      officialPriceUsd: null,
      discountPriceUsd: null,
      verifiedSavingsUsd: null,
      monetarySavingsClaimable: false,
      isPromotionalDiscount: kind !== "permanent_free_amenity",
      complimentaryBenefit: phrase,
      title: cleanCustomerFacingTitle(
        eligibility ? `${phrase} (${eligibility})` : phrase,
      ),
      offerDescription: ctx.slice(0, 220),
      evidenceSnippet: ctx.slice(0, 220),
      sourceTitleRaw: `${phrase} — ${ctx.slice(0, 60)}`.slice(0, 100),
      savingsCategory: isPermanentAmenity
        ? "transport_parking"
        : inferSavingsCategory(ctx),
      eligibility,
      requiresEligibilityConfirm: Boolean(eligibility),
    });
  }

  // Stay X get Y / package nights
  const stayRe =
    /\b(stay\s+(?:three|3|four|4|two|2)\s*(?:nights?|nts?)[^.]{0,40}(?:free|pay\s+for\s+(?:two|2)|get\s+(?:one|1)\s+free)|early\s+book(?:ing)?\s+(?:discount|rate|special)|mid[- ]?week\s+special)\b/gi;
  while ((m = stayRe.exec(plain)) !== null) {
    const phrase = m[1].replace(/\s+/g, " ").trim();
    const ctx = plain.slice(Math.max(0, m.index - 40), m.index + m[0].length + 80).trim();
    push({
      offerKind: "verified_promotional_package",
      verificationStatus: "verified_active",
      confidence: "verified",
      percentOff: null,
      officialPriceUsd: null,
      discountPriceUsd: null,
      verifiedSavingsUsd: null,
      monetarySavingsClaimable: false,
      packageTerms: phrase,
      title: cleanCustomerFacingTitle(phrase),
      offerDescription: ctx.slice(0, 220),
      evidenceSnippet: ctx.slice(0, 220),
      sourceTitleRaw: phrase.slice(0, 100),
      savingsCategory: "accommodation",
      eligibility: null,
    });
  }

  // Happy hour (dining promo — selection-dependent value)
  const hhRe = /\bhappy\s+hour\b[^.]{0,100}/gi;
  while ((m = hhRe.exec(plain)) !== null) {
    const ctx = m[0].replace(/\s+/g, " ").trim();
    push({
      offerKind: "verified_selection_dependent",
      verificationStatus: "verified_active",
      confidence: "verified",
      percentOff: null,
      officialPriceUsd: null,
      discountPriceUsd: null,
      verifiedSavingsUsd: null,
      monetarySavingsClaimable: false,
      title: cleanCustomerFacingTitle(`Happy hour`),
      offerDescription: ctx.slice(0, 220),
      evidenceSnippet: ctx.slice(0, 220),
      sourceTitleRaw: `Happy hour — ${ctx.slice(0, 70)}`.slice(0, 100),
      savingsCategory: "dining",
      eligibility: null,
    });
  }

  // Explicit two-price monetary pair on same snippet: was $X now $Y / $Y (was $X)
  const pairRe =
    /(?:was|regular(?:ly)?|from)\s*\$\s*([0-9]{1,4}(?:\.[0-9]{2})?)\b[^$]{0,40}\$\s*([0-9]{1,4}(?:\.[0-9]{2})?)|(?:now|only|just)\s*\$\s*([0-9]{1,4}(?:\.[0-9]{2})?)\b[^$]{0,40}(?:was|regular(?:ly)?)\s*\$\s*([0-9]{1,4}(?:\.[0-9]{2})?)/gi;
  while ((m = pairRe.exec(plain)) !== null) {
    let official;
    let discount;
    if (m[1] && m[2]) {
      official = Number(m[1]);
      discount = Number(m[2]);
    } else {
      discount = Number(m[3]);
      official = Number(m[4]);
    }
    if (!(official > discount) || discount <= 0 || official > 5000) continue;
    const ctx = plain.slice(Math.max(0, m.index - 40), m.index + m[0].length + 60).trim();
    push({
      offerKind: "verified_monetary_discount",
      verificationStatus: "verified_active",
      confidence: "verified",
      percentOff: Math.round(((official - discount) / official) * 100),
      officialPriceUsd: official,
      discountPriceUsd: discount,
      verifiedSavingsUsd: Math.round((official - discount) * 100) / 100,
      monetarySavingsClaimable: true,
      title: cleanCustomerFacingTitle(`$${discount} (was $${official})`),
      offerDescription: ctx.slice(0, 220),
      evidenceSnippet: ctx.slice(0, 220),
      sourceTitleRaw: `$${discount} (was $${official}) — ${ctx.slice(0, 50)}`.slice(
        0,
        100,
      ),
      savingsCategory: inferSavingsCategory(ctx),
      eligibility: null,
    });
  }

  // Learn novel promo phrases near known seeds for future cycles
  const learned = [];
  for (const term of activePromoTerminology()) {
    if (term.length < 5) continue;
    const idx = plain.toLowerCase().indexOf(term.toLowerCase());
    if (idx < 0) continue;
    const window = plain.slice(Math.max(0, idx - 20), idx + term.length + 40);
    const novel = window.match(
      /\b([a-z][a-z\s]{4,40}(?:special|discount|promo|offer|deal|rate))\b/i,
    );
    if (novel) learned.push(novel[1].trim().toLowerCase());
  }
  if (learned.length) persistLearnedTerminology(learned.slice(0, 8));

  return claims.slice(0, 20).map((c) => ({
    ...c,
    cityId,
    sourceId: sourceId || null,
    sourceUrl: sourceUrl || null,
    merchant: merchant || null,
    fabricated: false,
    customerFacing: true,
    offerKind: c.offerKind,
  }));
}

/**
 * Convert extracted claims into deals-store rows.
 */
export function claimsToDealRows(claims, { cityId } = {}) {
  return (claims || []).map((c, i) => {
    const key = `${cityId}|${c.offerKind}|${c.title}`.toLowerCase();
    const id = `promo-ver-${Buffer.from(key).toString("base64url").slice(0, 28)}`;
    const promotional = isPromotionalOfferKind(c.offerKind);
    const customerValue = isCustomerValueKind(c.offerKind);
    const amenity = c.offerKind === "permanent_free_amenity";
    const pctLabel =
      c.percentOff != null
        ? c.percentOffIsUpTo
          ? `up to ${c.percentOff}% off`
          : `${c.percentOff}% off`
        : null;
    return {
      id,
      title: cleanCustomerFacingTitle(c.title, {
        fallback: c.complimentaryBenefit || c.packageTerms || "Verified offer",
      }),
      sourceTitleRaw: c.sourceTitleRaw || c.title || null,
      category: mapCat(c.savingsCategory),
      savingsCategory: c.savingsCategory || "seasonal_promos",
      offerKind: c.offerKind,
      merchant: c.merchant || c.sourceId || "official_page",
      officialPriceUsd: c.officialPriceUsd ?? 0,
      discountPriceUsd: c.discountPriceUsd ?? 0,
      verifiedSavingsUsd: c.verifiedSavingsUsd ?? null,
      percentOff: c.percentOff ?? null,
      percentOffIsUpTo: Boolean(c.percentOffIsUpTo),
      complimentaryBenefit: c.complimentaryBenefit || null,
      packageTerms: c.packageTerms || null,
      monetarySavingsClaimable: Boolean(c.monetarySavingsClaimable),
      isPromotionalDiscount: promotional,
      isPermanentAmenity: amenity,
      sourceName: c.sourceId || "official_promo_page",
      sourceUrl: c.sourceUrl || null,
      confidence: "verified",
      verification: {
        status: "verified_active",
        checkedAt: new Date().toISOString(),
        offerKind: c.offerKind,
        evidenceSnippet: c.evidenceSnippet || null,
        note: c.monetarySavingsClaimable
          ? "Monetary pair extracted from official page — no invented reference"
          : amenity
            ? "Permanently free amenity — customer value, not counted as promotional discount"
            : "Promotional terms verified on official/allowlisted page — monetary $ not invented",
      },
      itineraryTags: [
        c.savingsCategory || "seasonal_promos",
        c.offerKind,
        promotional ? "verified_promo" : amenity ? "permanent_amenity" : "customer_value",
        c.percentOffIsUpTo ? "up_to_percent" : null,
      ].filter(Boolean),
      familyFriendly: true,
      popularityScore: 55,
      milesFromOrlando: 0,
      fabricated: false,
      // Amenities remain useful customer info but are not promotional discount stats
      customerFacing: customerValue,
      eligibility: c.eligibility || null,
      requiresEligibilityConfirm:
        Boolean(c.requiresEligibilityConfirm) || Boolean(c.eligibility),
      benefitSummary: pctLabel || c.complimentaryBenefit || c.packageTerms || null,
      offerDescription: c.offerDescription || c.title,
      expiresInDays: amenity ? 90 : 14,
      expiresAt: new Date(
        Date.now() + (amenity ? 90 : 14) * 86400000,
      ).toISOString(),
      cityId: cityId || c.cityId,
      _claimIndex: i,
    };
  });
}

function mapCat(savingsCategory) {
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

/** Diagnose why a probe/page did not yield a verified discount. */
export function diagnoseDiscoveryOutcome({
  fetchedOk,
  blocked,
  botChallenge,
  robotsDenied,
  claims = [],
  officialPriceOnly = false,
  priceNotFound = false,
} = {}) {
  if (robotsDenied) return "source_access_restrictions_robots";
  if (blocked || botChallenge) return "source_access_restrictions_bot_or_http";
  if (!fetchedOk) return "source_access_restrictions_fetch_failed";
  if (claims.some((c) => c.offerKind === "verified_monetary_discount"))
    return "promotion_verified_monetary";
  if (
    claims.some((c) =>
      [
        "verified_percentage_discount",
        "verified_complimentary_benefit",
        "verified_promotional_package",
        "verified_selection_dependent",
        "eligibility_restricted_offer",
        "free_experience",
      ].includes(c.offerKind),
    )
  ) {
    return "promotion_verified_non_monetary";
  }
  if (claims.some((c) => c.offerKind === "permanent_free_amenity")) {
    return "permanent_amenity_verified_not_promo";
  }
  if (officialPriceOnly) return "official_standard_pricing_no_discount";
  if (priceNotFound && claims.length === 0)
    return "promotion_not_discovered_or_absent";
  if (claims.length === 0) return "extraction_or_interpretation_gap";
  return "unverified_candidate_only";
}
