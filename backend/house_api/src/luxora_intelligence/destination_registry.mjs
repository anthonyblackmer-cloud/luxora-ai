/**
 * Luxora Intelligence destination enrollment.
 * Governed by the same supported destination / map registry as the app —
 * not a worldwide research mandate.
 *
 * Source of truth mirrors:
 *   lib/data/city_pack_ui_catalog.dart → uiVisibleCityIds (customer-supported)
 *   lib/data/paywall_catalog.dart → all unlock offers
 *   assets/city_packs/*.json → map packs on disk
 *
 * New city_pack_*.json files on disk auto-enroll as pending-map until added
 * to UI_SUPPORTED_DESTINATIONS (or UI catalog). Research starts when the map
 * is customer-visible — no duplicate research infrastructure.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const LUXORA_INTELLIGENCE_AUTH =
  "Founder 2026-12-14 — Luxora Autonomous Travel Intelligence";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CITY_PACKS_DIR = path.resolve(
  __dirname,
  "../../../../assets/city_packs",
);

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

/** Discover city_pack_*.json on disk not already in static registries. */
export function discoverCityPacksOnDisk() {
  const known = new Set([
    ...UI_SUPPORTED_DESTINATIONS.map((d) => d.cityId),
    ...PAYWALL_PENDING_DESTINATIONS.map((d) => d.cityId),
  ]);
  const found = [];
  try {
    if (!fs.existsSync(CITY_PACKS_DIR)) return found;
    for (const f of fs.readdirSync(CITY_PACKS_DIR)) {
      const m = /^city_pack_(.+)\.json$/i.exec(f);
      if (!m) continue;
      const cityId = m[1];
      if (known.has(cityId)) continue;
      if (cityId === "florida" || f.startsWith("state_pack_")) continue;
      let cityName = cityId;
      try {
        const raw = JSON.parse(
          fs.readFileSync(path.join(CITY_PACKS_DIR, f), "utf8"),
        );
        cityName = raw.cityName || raw.name || raw.title || cityId;
      } catch {
        /* pack name fallback */
      }
      found.push({
        cityId,
        cityName,
        region: "unspecified",
        hasCityPack: true,
        pendingReason: "city_pack_on_disk_not_yet_ui_supported",
        autoDiscovered: true,
      });
    }
  } catch {
    /* disk optional */
  }
  return found;
}

export function listIntelligenceEnrollment() {
  const supported = UI_SUPPORTED_DESTINATIONS.map((d) => ({
    ...d,
    enrolled: true,
    researchEligible: true,
    status: d.qualityValidationPrimary
      ? "primary_quality_validation"
      : "enrolled_queued",
  }));
  const autoPending = discoverCityPacksOnDisk();
  const pendingStatic = PAYWALL_PENDING_DESTINATIONS.map((d) => ({
    ...d,
    enrolled: true,
    researchEligible: false,
    status: "enrolled_pending_map",
  }));
  const pendingAuto = autoPending.map((d) => ({
    ...d,
    enrolled: true,
    researchEligible: false,
    status: "enrolled_pending_map",
  }));
  const pending = [...pendingStatic, ...pendingAuto];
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
    autoDiscoveredPacks: autoPending.map((d) => d.cityId),
    destinations: [...supported, ...pending],
    operatingPrinciple:
      "Founder builds/authorizes maps; Luxora independently develops expertise for enrolled destinations within resource bounds. New packs on disk auto-enroll pending map visibility — research starts when UI-supported.",
  };
}

export function researchEligibleCityIds() {
  return UI_SUPPORTED_DESTINATIONS.map((d) => d.cityId);
}
