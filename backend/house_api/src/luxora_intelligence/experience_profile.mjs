/**
 * Permanent destination intelligence profile.
 * Unknown fields stay null — never fabricate.
 */

export const LIFECYCLE_STATES = Object.freeze([
  "discovered",
  "investigated",
  "corroborated",
  "operationally_verified",
  "itinerary_eligible",
  "continuously_maintained",
  "pending",
  "rejected",
  "stale",
]);

export const EXPERIENCE_CATEGORIES = Object.freeze([
  "restaurant",
  "local_favorite",
  "hidden_gem",
  "popular_attraction",
  "lesser_known_attraction",
  "historic",
  "museum_culture",
  "springs_parks_trails",
  "beach_waterfront",
  "wildlife",
  "family_entertainment",
  "romantic",
  "nightlife_live",
  "independent_shop",
  "farmers_market",
  "festival",
  "seasonal_event",
  "free_inexpensive",
  "luxury",
  "unusual_memorable",
  "newly_opened",
  "underrated",
  "accessible",
  "rainy_day",
  "day_trip",
  "garden_nature",
  "dining_market",
  "discovery_candidate",
]);

/** Empty profile template — all unknowns explicit null. */
export function emptyExperienceProfile(partial = {}) {
  return {
    schema: "luxora_experience_profile_v1",
    canonicalName: partial.name || partial.canonicalName || null,
    aliases: partial.aliases || [],
    cityId: partial.cityId || null,
    geo: {
      class: partial.geoClass || null, // primary_destination | nearby | regional | extended_day_trip
      area: partial.area || null,
      neighborhood: partial.neighborhood || null,
      lat: null,
      lng: null,
      oneWayDriveMinFromHub: partial.oneWayDriveMinFromHub ?? null,
      tags: partial.geoTags || [],
    },
    category: partial.category || null,
    description: partial.description || null,
    distinguishingCharacteristics: partial.distinguishingCharacteristics || null,
    reasonsToVisit: partial.whySpecial || partial.reasonsToVisit || null,
    travelerSuitability: {
      bestFor: partial.bestFor || [],
      notIdealFor: partial.notIdealFor || [],
      ageSuitability: null,
      accessibility: null,
      physicalDemand: null,
    },
    reputation: {
      local: null,
      visitor: null,
      recurringPositive: partial.sentimentPublicPatterns || [],
      recurringNegative: partial.negativePatterns || [],
      reviewVolume: null,
      rating: null,
      ratingSource: null,
      conflictingEvidence: [],
    },
    economics: {
      priceRange: partial.practical?.costBand || null,
      valueAssessment: null,
      unexpectedCostsRisk: null,
    },
    operations: {
      hours: partial.practical?.hoursSnippet || null,
      typicalDurationHours: partial.practical?.typicalDurationHours ?? null,
      reservationRequired: null,
      parking: null,
      transportation: null,
      rainFriendly: partial.practical?.rainFriendly ?? null,
      seasonalNotes: null,
      arriveEarly: partial.practical?.arriveEarly ?? null,
    },
    complements: {
      nearbyRestaurants: [],
      nearbyAttractions: [],
      frequentlyMentionedWith: [],
      halfDayPairings: [],
    },
    limitations: {
      known: partial.limitations || [],
      crowds: null,
      waits: null,
      temporaryClosures: null,
    },
    provenance: {
      sources: partial.evidence || [],
      verifiedAtUtc: partial.practical?.corroboratedAtUtc || null,
      confidence: partial.confidence || "unknown",
      freshness: null,
    },
    lifecycle: partial.lifecycle || partial.status || "discovered",
    fabricatedFields: false,
    ...partial.profileExtras,
  };
}

export function mergeProfile(existing, patch) {
  const base = existing?.schema
    ? existing
    : emptyExperienceProfile(existing || {});
  // Never overwrite known with fabricated; only fill nulls or explicit patch
  const out = structuredClone(base);
  function deepMerge(target, src) {
    if (!src || typeof src !== "object") return;
    for (const [k, v] of Object.entries(src)) {
      if (v == null) continue;
      if (
        typeof v === "object" &&
        !Array.isArray(v) &&
        typeof target[k] === "object" &&
        target[k] &&
        !Array.isArray(target[k])
      ) {
        deepMerge(target[k], v);
      } else if (Array.isArray(v) && v.length) {
        target[k] = v;
      } else if (!Array.isArray(v)) {
        target[k] = v;
      }
    }
  }
  deepMerge(out, patch);
  out.fabricatedFields = false;
  out.updatedAtUtc = new Date().toISOString();
  return out;
}

export function advanceLifecycle(current, event) {
  const order = [
    "discovered",
    "investigated",
    "corroborated",
    "operationally_verified",
    "itinerary_eligible",
    "continuously_maintained",
  ];
  if (event === "reject") return "rejected";
  if (event === "stale") return "stale";
  if (event === "pending") return "pending";
  const i = order.indexOf(current);
  const j = order.indexOf(event);
  if (j >= 0) return order[Math.max(i, j)];
  return current || "discovered";
}

/** Freshness policy by field type */
export const FRESHNESS_POLICY = {
  upcoming_events: { maxAgeDays: 7 },
  closures: { maxAgeDays: 3 },
  operating_hours: { maxAgeDays: 30 },
  geographic: { maxAgeDays: 365 },
  historical_description: { maxAgeDays: 365 },
  sentiment_patterns: { maxAgeDays: 90 },
};
