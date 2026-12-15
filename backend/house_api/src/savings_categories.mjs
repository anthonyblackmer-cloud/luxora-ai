/**
 * Savings Intelligence categories — starting points, not permanent restrictions.
 * Workers may discover additional savingsCategory values when genuine value appears.
 */
export const SAVINGS_CATEGORY_SEEDS = Object.freeze([
  "accommodation",
  "dining",
  "theme_park_tickets",
  "recreation",
  "outdoor_tours",
  "museums_culture",
  "entertainment",
  "transport_parking",
  "shopping",
  "family_packages",
  "eligibility_discounts",
  "seasonal_promos",
  "free_admission",
  "attractions",
  "tours",
  "water_parks",
]);

/** Map legacy TicketDealCategory names → savings taxonomy. */
export const LEGACY_DEAL_CATEGORY_TO_SAVINGS = Object.freeze({
  themeParks: "theme_park_tickets",
  attractions: "attractions",
  tours: "tours",
  diningExperiences: "dining",
  waterParks: "water_parks",
  familyActivities: "recreation",
  entertainment: "entertainment",
  accommodation: "accommodation",
  shopping: "shopping",
  transport: "transport_parking",
  freeAdmission: "free_admission",
});

export const OFFER_VERIFICATION_STATUSES = Object.freeze([
  "verified_active",
  "awaiting_verification",
  "official_price_verified",
  "official_verified_discount_unverified",
  "estimated_not_live_verified",
  "unconfirmed",
  "historical",
  "expired",
  "rejected",
  "source_blocked_or_unavailable",
  "expiry_rolled_forward_estimated",
]);

/** Typed verified offer shapes — monetary $ only when both prices stated. */
export const VERIFIED_OFFER_KIND_STATUSES = Object.freeze([
  "verified_monetary_discount",
  "verified_percentage_discount",
  "verified_complimentary_benefit",
  "verified_promotional_package",
  "verified_selection_dependent",
  "official_standard_pricing",
  "unverified_promotional_candidate",
]);

export const ELIGIBILITY_KINDS = Object.freeze([
  "military",
  "senior",
  "student",
  "resident",
  "aaa",
  "florida_resident",
  "other",
]);

/**
 * Keyword → category hints for autonomous promo page extraction.
 * Illustrative — discovery may invent new category labels when warranted.
 */
export const PROMO_KEYWORD_HINTS = Object.freeze([
  { re: /hotel|resort|b&b|bed\s*and\s*breakfast|boutique\s+inn|lodging/i, category: "accommodation" },
  { re: /happy\s*hour|dining|restaurant|prix\s*fixe|brunch\s+special|coupon/i, category: "dining" },
  { re: /theme\s*park|disney|universal|seaworld|ticket\s+deal/i, category: "theme_park_tickets" },
  { re: /mini\s*golf|bowling|escape\s*room|arcade|laser\s*tag/i, category: "recreation" },
  { re: /kayak|fishing\s+charter|boat\s+tour|paddle|eco\s*tour/i, category: "outdoor_tours" },
  { re: /museum|aquarium|zoo|gallery|historic\s+site/i, category: "museums_culture" },
  { re: /dinner\s+show|concert|comedy|nightlife|show\s+tickets/i, category: "entertainment" },
  { re: /rental\s+car|parking|shuttle|rideshare\s+promo|lyft|uber/i, category: "transport_parking" },
  { re: /outlet|shopping|retail\s+promo|merchant\s+special/i, category: "shopping" },
  { re: /family\s+package|combo\s+ticket|bundle\s+pass/i, category: "family_packages" },
  { re: /military|senior|student|resident|aaa\s+discount/i, category: "eligibility_discounts" },
  { re: /seasonal|limited\s*time|flash\s+sale|holiday\s+promo/i, category: "seasonal_promos" },
  { re: /free\s+admission|free\s+entry|no\s+cost|complimentary/i, category: "free_admission" },
  { re: /water\s*park|aquatica|typhoon|blizzard/i, category: "water_parks" },
]);

export function inferSavingsCategory(text, legacyCategory) {
  const blob = String(text || "");
  for (const h of PROMO_KEYWORD_HINTS) {
    if (h.re.test(blob)) return h.category;
  }
  if (legacyCategory && LEGACY_DEAL_CATEGORY_TO_SAVINGS[legacyCategory]) {
    return LEGACY_DEAL_CATEGORY_TO_SAVINGS[legacyCategory];
  }
  return "attractions";
}
