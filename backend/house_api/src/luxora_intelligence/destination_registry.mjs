/**
 * Luxora Intelligence destination enrollment facade.
 *
 * Authoritative data lives in destination_registry_store.mjs
 * (`.local-luxora-server/intelligence/destination_registry.json`).
 * LEGACY_SEED_DESTINATIONS seeds that file once — this module no longer
 * requires editing UI_SUPPORTED_DESTINATIONS to enroll cities.
 */
import {
  adminListPayload,
  getDestination,
  LEGACY_SEED_DESTINATIONS,
  listDestinations,
  loadRegistryDoc,
  researchEligibleDestinationIds,
} from "./destination_registry_store.mjs";

export const LUXORA_INTELLIGENCE_AUTH =
  "Founder 2026-12-15 — Broad Autonomous Research Freedom (P0–P7); curated sources are starting points, not boundaries";

export const PRIMARY_VALIDATION_CITY_ID = "orlando";

/** @deprecated Seed snapshot only — do not use as live allowlist. */
export const UI_SUPPORTED_DESTINATIONS = LEGACY_SEED_DESTINATIONS.filter(
  (d) => d.publicationStatus === "published_production",
).map((d) => ({
  cityId: d.destinationId,
  cityName: d.city,
  region: d.region,
  hasCityPack: d.legacyBundled === true,
  qualityValidationPrimary: d.qualityValidationPrimary === true,
}));

/** @deprecated Pending entries now live in the durable registry. */
export const PAYWALL_PENDING_DESTINATIONS = LEGACY_SEED_DESTINATIONS.filter(
  (d) => d.publicationStatus !== "published_production",
).map((d) => ({
  cityId: d.destinationId,
  cityName: d.city,
  region: d.region,
  hasCityPack: d.legacyBundled === true,
  pendingReason: "registry_not_customer_published",
}));

export function listIntelligenceEnrollment() {
  loadRegistryDoc();
  const destinations = listDestinations().map((d) => {
    let status = "enrolled_queued";
    if (d.qualityValidationPrimary) status = "primary_quality_validation";
    else if (d.publicationStatus === "suspended") status = "suspended";
    else if (
      d.publicationStatus === "published_production" ||
      d.publicationStatus === "published_preview"
    ) {
      status = "published";
    } else if (!d.researchEnabled) status = "enrolled_pending_research";
    else status = "research_only";
    return {
      cityId: d.destinationId,
      cityName: d.city,
      region: d.region,
      country: d.country,
      enrolled: true,
      researchEligible: d.researchEnabled === true,
      status,
      publicationStatus: d.publicationStatus,
      accessTier: d.accessTier,
      hasCityPack: d.legacyBundled === true,
      readiness: d.readiness,
      contentVersion: d.contentVersion,
    };
  });
  const researchCount = destinations.filter((d) => d.researchEligible).length;
  const publishedCount = destinations.filter(
    (d) =>
      d.publicationStatus === "published_production" ||
      d.publicationStatus === "published_preview",
  ).length;
  return {
    schema: "luxora_destination_intelligence_enrollment_v1",
    atUtc: new Date().toISOString(),
    authorization: LUXORA_INTELLIGENCE_AUTH,
    supportedCount: publishedCount,
    pendingCount: destinations.length - publishedCount,
    paywallOfferCount: destinations.length,
    founderApproximate: String(destinations.length),
    exactUiSupportedCount: destinations.filter(
      (d) => d.publicationStatus === "published_production",
    ).length,
    primaryValidationCityId: PRIMARY_VALIDATION_CITY_ID,
    autoDiscoveredPacks: [],
    destinations,
    researchEligibleCount: researchCount,
    operatingPrinciple:
      "House destination_registry.json is source of truth. ResearchEnabled is independent of customer publication. New cities enroll via Intelligence Center without mobile rebuilds.",
    registry: adminListPayload(),
  };
}

/** Research runs for any destination with researchEnabled — not publication. */
export function researchEligibleCityIds() {
  return researchEligibleDestinationIds();
}

export function destinationById(cityId) {
  return getDestination(cityId);
}
