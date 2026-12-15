/**
 * Controlled integration path: verified Luxora Intelligence → Places overlay.
 *
 * - Never overwrites trusted curated catalog IDs.
 * - Only emits itinerary-ready / operationally verified experiences.
 * - Stable ids: intel-{cityId}-{experienceId}
 * - Provenance + freshness + rollback via overlay revisions.
 * - Offline fallback: app keeps local curated + OSM when house overlay empty.
 */
import fs from "node:fs";
import path from "node:path";
import {
  listExperiences,
  intelligenceRoot,
} from "./knowledge_store.mjs";
import { researchEligibleCityIds } from "./destination_registry.mjs";
import {
  isInExistingCatalog,
  resolveCatalogPlace,
  loadCatalogTitles,
} from "./catalog_index.mjs";
import { lookupVerifiedGeoAnchor } from "./verified_geo_anchors.mjs";
import { resolveGeoAnchor } from "./geo_resolution.mjs";
import { classifyCandidateStatus } from "./candidate_quality.mjs";

const DEFAULT_UNSPLASH = "7zLvXcOcu74"; // Lake Eola card — neutral Orlando nature

const CATEGORY_MAP = {
  restaurant: "dining",
  dining_market: "dining",
  local_favorite: "dining",
  hidden_gem: "nature",
  popular_attraction: "adventure",
  lesser_known_attraction: "adventure",
  historic: "family",
  museum_culture: "family",
  springs_parks_trails: "springs",
  beach_waterfront: "beach",
  wildlife: "nature",
  family_entertainment: "family",
  romantic: "romantic",
  nightlife_live: "nightlife",
  garden_nature: "nature",
  day_trip: "adventure",
  luxury: "wellness",
};

function slugify(s) {
  return String(s || "place")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 72);
}

export function experienceCoords(exp, cityId = null) {
  const lat =
    Number(exp.geo?.lat) ||
    Number(exp.profile?.geo?.lat) ||
    Number(exp.latitude) ||
    Number(exp.lat);
  const lng =
    Number(exp.geo?.lng) ||
    Number(exp.profile?.geo?.lng) ||
    Number(exp.longitude) ||
    Number(exp.lng);
  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    return { lat, lng, coordSource: "experience_profile" };
  }
  const catalog = resolveCatalogPlace(exp.name);
  if (
    catalog &&
    Number.isFinite(catalog.lat) &&
    Number.isFinite(catalog.lng)
  ) {
    return {
      lat: catalog.lat,
      lng: catalog.lng,
      coordSource: "existing_catalog",
      catalogId: catalog.id || null,
    };
  }
  const city = cityId || exp.cityId || exp.city_id || null;
  const anchor =
    resolveGeoAnchor(exp.name, { cityId: city }) ||
    lookupVerifiedGeoAnchor(exp.name, { cityId: city });
  if (anchor) {
    return {
      lat: anchor.lat,
      lng: anchor.lng,
      location: anchor.location,
      coordSource: anchor.coordSource || "verified_geo_anchor",
      provenance: anchor.provenance,
      sourceUrl: anchor.sourceUrl,
    };
  }
  return null;
}

function mapCategory(exp) {
  const raw = String(exp.category || "").toLowerCase();
  return CATEGORY_MAP[raw] || "nature";
}

/**
 * Build house `/v1/places` overlay rows from verified Intelligence only.
 */
export function buildVerifiedPlacesOverlay({
  cityIds = null,
  includeCatalogMatchesAsHintsOnly = true,
} = {}) {
  loadCatalogTitles(); // warm cache
  const cities = cityIds || researchEligibleCityIds();
  const places = [];
  const skipped = [];
  const atUtc = new Date().toISOString();

  for (const cityId of cities) {
    for (const exp of listExperiences(cityId)) {
      const lane = classifyCandidateStatus(exp);
      const verified =
        exp.itineraryReady === true ||
        exp.operationalFactsVerified === true ||
        lane === "verified" ||
        lane === "itinerary_ready";
      if (!verified || exp.rejected) {
        skipped.push({
          id: exp.id,
          cityId,
          reason: "not_verified",
          lane,
        });
        continue;
      }
      // Chrome / template junk
      if (!exp.name || /\{\{|data\.title/i.test(exp.name)) {
        skipped.push({ id: exp.id, cityId, reason: "invalid_name" });
        continue;
      }

      const inCatalog = isInExistingCatalog(exp.name);
      const catalog = resolveCatalogPlace(exp.name);
      // Trusted catalog already available via PlacesRepository local load —
      // do not emit a competing overlay row that could overwrite.
      if (inCatalog || catalog?.id) {
        if (includeCatalogMatchesAsHintsOnly) {
          skipped.push({
            id: exp.id,
            cityId,
            reason: "already_in_trusted_catalog",
            catalogId: catalog?.id || null,
            enrichmentAvailable: true,
          });
        }
        continue;
      }

      const coords = experienceCoords(exp, cityId);
      if (!coords) {
        skipped.push({
          id: exp.id,
          cityId,
          reason: "missing_verified_coordinates",
          note: "Held for geo enrichment — not fabricated",
        });
        continue;
      }

      const externalId = `intel-${cityId}-${exp.id}`;
      const unsplash =
        catalog?.unsplash ||
        exp.unsplashPhotoId ||
        DEFAULT_UNSPLASH;
      places.push({
        external_id: externalId,
        slug: `intel-${cityId}-${slugify(exp.name)}`,
        title: exp.name,
        category: mapCategory(exp),
        unsplash_photo_id: unsplash,
        location:
          coords.location ||
          exp.geo?.area ||
          exp.practical?.area ||
          `${cityId}`,
        latitude: coords.lat,
        longitude: coords.lng,
        description:
          exp.whySpecial ||
          exp.description ||
          exp.note ||
          "Verified Luxora Intelligence discovery.",
        mood_tags: [
          "intelligence_verified",
          ...(Array.isArray(exp.bestFor) ? exp.bestFor.slice(0, 4) : []),
        ],
        aspect_role: "card",
        sort_order: 9000,
        is_active: true,
        website: exp.practical?.website || exp.discoverySourceUrl || null,
        source: "curated", // LuxPlaceSource enum: curated | osm — provenance below
        city_pack_id: cityId,
        // Bridge metadata (ignored by LuxPlace.fromSupabaseRow extras)
        luxora_intelligence: {
          experienceId: exp.id,
          cityId,
          provenance: "luxora_intelligence_verified",
          coordSource: coords.coordSource,
          coordProvenance: coords.provenance || null,
          coordSourceUrl: coords.sourceUrl || null,
          outsideExistingCatalog: true,
          freshnessAtUtc: exp.updatedAtUtc || atUtc,
          neverOverwriteTrustedCatalog: true,
        },
      });
    }
  }

  return {
    schema: "luxora_intelligence_places_overlay_v1",
    atUtc,
    places,
    placeCount: places.length,
    skippedCount: skipped.length,
    skippedSample: skipped.slice(0, 20),
    policy: {
      overwriteTrustedCatalog: false,
      requiresVerification: true,
      productionPlannerCutover: false,
      offlineFallback: "local_curated_plus_osm",
    },
  };
}

export function persistPlacesOverlay() {
  const overlay = buildVerifiedPlacesOverlay();
  const root = intelligenceRoot();
  const dir = path.join(root, "overlays");
  fs.mkdirSync(dir, { recursive: true });
  const latest = path.join(dir, "places_overlay_latest.json");
  const prev = path.join(dir, "places_overlay_previous.json");
  if (fs.existsSync(latest)) {
    fs.copyFileSync(latest, prev);
  }
  fs.writeFileSync(latest, JSON.stringify(overlay, null, 2));
  // Also write revision stamp for rollback
  const rev = path.join(
    dir,
    `places_overlay_${overlay.atUtc.replace(/[:.]/g, "-")}.json`,
  );
  fs.writeFileSync(rev, JSON.stringify(overlay, null, 2));
  return { overlay, latestPath: latest, previousPath: prev, revisionPath: rev };
}

export function loadPlacesOverlay({ preferPrevious = false } = {}) {
  const root = intelligenceRoot();
  const fp = path.join(
    root,
    "overlays",
    preferPrevious ? "places_overlay_previous.json" : "places_overlay_latest.json",
  );
  try {
    if (!fs.existsSync(fp)) return null;
    return JSON.parse(fs.readFileSync(fp, "utf8"));
  } catch {
    return null;
  }
}

export function rollbackPlacesOverlay() {
  const root = intelligenceRoot();
  const latest = path.join(root, "overlays", "places_overlay_latest.json");
  const prev = path.join(root, "overlays", "places_overlay_previous.json");
  if (!fs.existsSync(prev)) {
    return { ok: false, reason: "no_previous_overlay" };
  }
  fs.copyFileSync(prev, latest);
  return { ok: true, restoredFrom: prev };
}

/** Concierge-safe verified place hints (catalog + intelligence). */
export function buildVerifiedKnowledgeHints(cityId, { limit = 24 } = {}) {
  const hints = [];
  for (const exp of listExperiences(cityId)) {
    const verified =
      exp.itineraryReady === true || exp.operationalFactsVerified === true;
    if (!verified || exp.rejected || !exp.name) continue;
    if (/\{\{|data\.title/i.test(exp.name)) continue;
    hints.push({
      id: isInExistingCatalog(exp.name)
        ? resolveCatalogPlace(exp.name)?.id || exp.id
        : `intel-${cityId}-${exp.id}`,
      title: exp.name,
      category: exp.category || "discovery",
      location: exp.geo?.area || exp.practical?.area || cityId,
      moodTags: (exp.bestFor || []).slice(0, 4),
      verified: true,
      outsideCatalog: exp.outsideExistingCatalog === true,
      source: isInExistingCatalog(exp.name)
        ? "trusted_catalog"
        : "intelligence_verified",
    });
    if (hints.length >= limit) break;
  }
  return hints;
}
