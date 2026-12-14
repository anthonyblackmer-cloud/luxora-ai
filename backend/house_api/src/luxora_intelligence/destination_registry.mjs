/**
 * Luxora Intelligence destination enrollment.
 * Governed by the same supported destination / map registry as the app —
 * not a worldwide research mandate.
 *
 * Source of truth mirrors:
 *   lib/data/city_pack_ui_catalog.dart → uiVisibleCityIds (customer-supported)
 *   lib/data/paywall_catalog.dart → all unlock offers
 *   assets/city_packs/*.json → map packs on disk
 */

export const LUXORA_INTELLIGENCE_AUTH =
  "Founder 2026-12-14 — Luxora Autonomous Travel Intelligence";

/** Customer-facing supported destinations (map + unlock UI). */
export const UI_SUPPORTED_DESTINATIONS = [
  {
    cityId: "orlando",
    cityName: "Orlando",
    region: "Florida",
    hasCityPack: true,
    qualityValidationPrimary: true,
  },
  {
    cityId: "miami",
    cityName: "Miami",
    region: "Florida",
    hasCityPack: true,
  },
  {
    cityId: "florida-keys",
    cityName: "Florida Keys",
    region: "Florida",
    hasCityPack: true,
  },
  {
    cityId: "tampa-bay",
    cityName: "Tampa Bay",
    region: "Florida",
    hasCityPack: true,
  },
  {
    cityId: "st-augustine",
    cityName: "St. Augustine",
    region: "Florida",
    hasCityPack: true,
  },
  {
    cityId: "naples",
    cityName: "Naples",
    region: "Florida",
    hasCityPack: true,
  },
  {
    cityId: "destin-30a",
    cityName: "Destin & 30A",
    region: "Florida",
    hasCityPack: true,
  },
  {
    cityId: "vegas",
    cityName: "Las Vegas",
    region: "Nevada",
    hasCityPack: true,
  },
  {
    cityId: "nyc",
    cityName: "New York City",
    region: "New York",
    hasCityPack: true,
  },
];

/**
 * Paywall-registered but not yet UI-supported / full map.
 * Enrolled as pending — research does not run until map is visible.
 */
export const PAYWALL_PENDING_DESTINATIONS = [
  {
    cityId: "nashville",
    cityName: "Nashville",
    region: "Tennessee",
    hasCityPack: false,
    pendingReason: "paywall_offer_without_ui_map",
  },
  {
    cityId: "paris",
    cityName: "Paris",
    region: "France",
    hasCityPack: true,
    pendingReason: "city_pack_present_ui_hidden",
  },
];

export const PRIMARY_VALIDATION_CITY_ID = "orlando";

export function listIntelligenceEnrollment() {
  const supported = UI_SUPPORTED_DESTINATIONS.map((d) => ({
    ...d,
    enrolled: true,
    researchEligible: true,
    status: d.qualityValidationPrimary
      ? "primary_quality_validation"
      : "enrolled_queued",
  }));
  const pending = PAYWALL_PENDING_DESTINATIONS.map((d) => ({
    ...d,
    enrolled: true,
    researchEligible: false,
    status: "enrolled_pending_map",
  }));
  return {
    schema: "luxora_destination_intelligence_enrollment_v1",
    atUtc: new Date().toISOString(),
    authorization: LUXORA_INTELLIGENCE_AUTH,
    supportedCount: supported.length,
    pendingCount: pending.length,
    paywallOfferCount: supported.length + pending.length,
    founderApproximate: "~10",
    exactUiSupportedCount: supported.length,
    primaryValidationCityId: PRIMARY_VALIDATION_CITY_ID,
    destinations: [...supported, ...pending],
    operatingPrinciple:
      "Founder builds/authorizes maps; Luxora independently develops expertise for enrolled destinations within resource bounds.",
  };
}

export function researchEligibleCityIds() {
  return UI_SUPPORTED_DESTINATIONS.map((d) => d.cityId);
}
