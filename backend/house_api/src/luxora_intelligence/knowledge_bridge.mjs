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
import { destinationById, researchEligibleCityIds } from "./destination_registry.mjs";
import { coordinatesBelongToDestination } from "./destination_identity.mjs";
import {
  isInExistingCatalog,
  resolveCatalogPlace,
  loadCatalogTitles,
} from "./catalog_index.mjs";
import { lookupVerifiedGeoAnchor } from "./verified_geo_anchors.mjs";
import { resolveGeoAnchor } from "./geo_resolution.mjs";
import { classifyCandidateStatus, isChromeCandidate } from "./candidate_quality.mjs";
import { isClosedOrStaleDiningName } from "./dining_venue_facts.mjs";
import { isExcludedFromCustomerRecommendations } from "./knowledge_maintenance.mjs";
import { classifyExperienceRecord } from "./experience_category.mjs";
import {
  isGenericBrandHubUrl,
  isGenericChainVenueName,
} from "./verification_policy.mjs";

/** Destination-neutral placeholder. Not a photograph of another city. */
export const NEUTRAL_PLACEHOLDER_PHOTO_ID = "luxora-neutral";
const ORLANDO_LAKE_EOLA_ID = "7zLvXcOcu74";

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
  lodging: "hotel",
  hotel: "hotel",
  accommodation: "hotel",
  accommodations: "hotel",
  attraction: "adventure",
  recreation: "springs",
};

function loadPhotographyAssignments() {
  try {
    const fp = path.join(intelligenceRoot(), "photography", "registry.json");
    if (!fs.existsSync(fp)) return {};
    const doc = JSON.parse(fs.readFileSync(fp, "utf8"));
    return doc.assignments && typeof doc.assignments === "object"
      ? doc.assignments
      : {};
  } catch {
    return {};
  }
}

function photographyAssignment(entityType, entityId, assignments = null) {
  const map = assignments || loadPhotographyAssignments();
  return map?.[`${entityType}:${entityId}`] || null;
}

function authenticPhotoId(assignment) {
  const id = assignment?.unsplashId;
  if (!id || id === ORLANDO_LAKE_EOLA_ID || id === NEUTRAL_PLACEHOLDER_PHOTO_ID) {
    return null;
  }
  if (
    ["improved", "verified_published", "catalog_bundled", "founder_forced", "restored"].includes(
      assignment.status,
    )
  ) {
    return id;
  }
  return null;
}

/** Never represent a non-Orlando place with Orlando Lake Eola photography. */
export function overlayPhotoId({
  cityId,
  exp,
  catalog,
  externalId,
  assignments = null,
}) {
  if (catalog?.unsplash && catalog.unsplash !== ORLANDO_LAKE_EOLA_ID) {
    return catalog.unsplash;
  }
  if (
    exp?.unsplashPhotoId &&
    exp.unsplashPhotoId !== ORLANDO_LAKE_EOLA_ID &&
    exp.unsplashPhotoId !== NEUTRAL_PLACEHOLDER_PHOTO_ID
  ) {
    return exp.unsplashPhotoId;
  }
  const photoAssignments = assignments || loadPhotographyAssignments();
  const venue =
    authenticPhotoId(
      photographyAssignment("place", externalId, photoAssignments),
    ) ||
    authenticPhotoId(photographyAssignment("place", exp?.id, photoAssignments));
  if (venue) return venue;
  // Venue cards without an authentic venue photograph use a neutral placeholder.
  // Destination heroes stay on the destination pack, not on unrelated venue cards.
  if (cityId === "orlando" && catalog?.unsplash) return catalog.unsplash;
  return NEUTRAL_PLACEHOLDER_PHOTO_ID;
}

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
  const classified = classifyExperienceRecord(exp.cityId, exp);
  const raw = String(classified || exp.category || "").toLowerCase();
  return CATEGORY_MAP[raw] || "nature";
}

function createOverlayBuildState({
  cityIds = null,
  includeCatalogMatchesAsHintsOnly = true,
} = {}) {
  loadCatalogTitles(); // warm cache
  // Registry is several megabytes. Parsing it once per experience blocked
  // /health for ~17s and made the house watchdog restart a live API.
  return {
    photoAssignments: loadPhotographyAssignments(),
    cities: cityIds || researchEligibleCityIds(),
    places: [],
    skipped: [],
    atUtc: new Date().toISOString(),
    includeCatalogMatchesAsHintsOnly,
  };
}

function considerOverlayExperience(state, cityId, exp) {
  const { places, skipped, photoAssignments, atUtc, includeCatalogMatchesAsHintsOnly } =
    state;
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
    return;
  }
  // Chrome / template junk
  if (
    !exp.name ||
    /\{\{|data\.title/i.test(exp.name) ||
    isChromeCandidate(exp.name) ||
    isGenericChainVenueName(exp.name) ||
    isGenericBrandHubUrl(exp.practical?.website || exp.discoverySourceUrl, exp.name)
  ) {
    skipped.push({ id: exp.id, cityId, reason: "invalid_name" });
    return;
  }
  if (isClosedOrStaleDiningName(exp.name)) {
    skipped.push({ id: exp.id, cityId, reason: "closed_or_stale_dining_name" });
    return;
  }
  if (
    isExcludedFromCustomerRecommendations(exp.name, cityId, {
      title: exp.name,
      name: exp.name,
      category: exp.category,
      location: exp.geo?.area || exp.practical?.area || "",
      description: exp.whySpecial || exp.description || "",
      lat: exp.geo?.lat,
      lng: exp.geo?.lng,
      geo: exp.geo,
      operatingStatus: exp.operatingStatus,
      recommendable: exp.recommendable,
    })
  ) {
    skipped.push({
      id: exp.id,
      cityId,
      reason: "maintenance_excluded",
      retainedHistorically: true,
    });
    return;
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
    return;
  }

  const coords = experienceCoords(exp, cityId);
  if (!coords) {
    skipped.push({
      id: exp.id,
      cityId,
      reason: "missing_verified_coordinates",
      note: "Held for geo enrichment — not fabricated",
    });
    return;
  }
  const dest = destinationById(cityId);
  if (
    dest &&
    !coordinatesBelongToDestination(coords.lat, coords.lng, dest, { slackMiles: 8 })
  ) {
    skipped.push({
      id: exp.id,
      cityId,
      reason: "off_destination_coordinates",
      note: "Verified coordinates fall outside the canonical destination radius",
    });
    return;
  }

  const externalId = `intel-${cityId}-${exp.id}`;
  const unsplash = overlayPhotoId({
    cityId,
    exp,
    catalog,
    externalId,
    assignments: photoAssignments,
  });
  const dedupeKey = `${cityId}|${String(exp.name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()}`;
  if (places.some((p) => p.luxora_intelligence?.dedupeKey === dedupeKey)) {
    skipped.push({ id: exp.id, cityId, reason: "duplicate_verified_name" });
    return;
  }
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
      dedupeKey,
    },
  });
}

function finishOverlayBuild(state) {
  return {
    schema: "luxora_intelligence_places_overlay_v1",
    atUtc: state.atUtc,
    places: state.places,
    placeCount: state.places.length,
    skippedCount: state.skipped.length,
    skippedSample: state.skipped.slice(0, 20),
    policy: {
      overwriteTrustedCatalog: false,
      requiresVerification: true,
      productionPlannerCutover: false,
      offlineFallback: "local_curated_plus_osm",
    },
  };
}

/**
 * Build house `/v1/places` overlay rows from verified Intelligence only.
 */
export function buildVerifiedPlacesOverlay(options = {}) {
  const state = createOverlayBuildState(options);
  for (const cityId of state.cities) {
    for (const exp of listExperiences(cityId)) {
      considerOverlayExperience(state, cityId, exp);
    }
  }
  return finishOverlayBuild(state);
}

export async function buildVerifiedPlacesOverlayAsync(options = {}) {
  const state = createOverlayBuildState(options);
  let seen = 0;
  for (const cityId of state.cities) {
    for (const exp of listExperiences(cityId)) {
      considerOverlayExperience(state, cityId, exp);
      if (++seen % 20 === 0) {
        await new Promise((resolve) => setImmediate(resolve));
      }
    }
  }
  return finishOverlayBuild(state);
}

const OVERLAY_PERSIST_MIN_INTERVAL_MS = 60_000;
let lastOverlayPersistAt = 0;
let lastOverlayPersistResult = null;

export function persistPlacesOverlay({ force = false } = {}) {
  const root = intelligenceRoot();
  const dir = path.join(root, "overlays");
  const latest = path.join(dir, "places_overlay_latest.json");
  const prev = path.join(dir, "places_overlay_previous.json");
  const now = Date.now();
  // Photography and verification can request an overlay refresh many times a
  // minute. Rebuilding every experience file on each request blocks /health
  // and makes the house watchdog restart a live API.
  if (
    !force &&
    lastOverlayPersistResult &&
    now - lastOverlayPersistAt < OVERLAY_PERSIST_MIN_INTERVAL_MS
  ) {
    return lastOverlayPersistResult;
  }
  if (!force && fs.existsSync(latest)) {
    const ageMs = now - fs.statSync(latest).mtimeMs;
    if (ageMs >= 0 && ageMs < OVERLAY_PERSIST_MIN_INTERVAL_MS) {
      const cached = loadPlacesOverlay();
      if (cached?.places) {
        lastOverlayPersistAt = now;
        lastOverlayPersistResult = {
          overlay: cached,
          latestPath: latest,
          previousPath: prev,
          revisionPath: latest,
          reused: true,
        };
        return lastOverlayPersistResult;
      }
    }
  }

  const overlay = buildVerifiedPlacesOverlay();
  fs.mkdirSync(dir, { recursive: true });
  if (fs.existsSync(latest)) {
    fs.copyFileSync(latest, prev);
  }
  fs.writeFileSync(latest, JSON.stringify(overlay, null, 2));
  // Keep latest + previous only. Timestamped copies grew to thousands of files
  // and stalled the customer API.
  lastOverlayPersistAt = Date.now();
  lastOverlayPersistResult = {
    overlay,
    latestPath: latest,
    previousPath: prev,
    revisionPath: latest,
    reused: false,
  };
  return lastOverlayPersistResult;
}

let overlayPersistInFlight = null;

export async function persistPlacesOverlayAsync({ force = false } = {}) {
  if (overlayPersistInFlight) {
    const current = await overlayPersistInFlight;
    if (!force) return current;
  }
  const root = intelligenceRoot();
  const dir = path.join(root, "overlays");
  const latest = path.join(dir, "places_overlay_latest.json");
  const now = Date.now();
  if (
    !force &&
    lastOverlayPersistResult &&
    now - lastOverlayPersistAt < OVERLAY_PERSIST_MIN_INTERVAL_MS
  ) {
    return lastOverlayPersistResult;
  }
  if (!force && fs.existsSync(latest)) {
    const ageMs = now - fs.statSync(latest).mtimeMs;
    if (ageMs >= 0 && ageMs < OVERLAY_PERSIST_MIN_INTERVAL_MS) {
      const cached = loadPlacesOverlay();
      if (cached?.places) {
        lastOverlayPersistAt = now;
        lastOverlayPersistResult = {
          overlay: cached,
          latestPath: latest,
          previousPath: path.join(dir, "places_overlay_previous.json"),
          revisionPath: latest,
          reused: true,
        };
        return lastOverlayPersistResult;
      }
    }
  }

  overlayPersistInFlight = (async () => {
    const overlay = await buildVerifiedPlacesOverlayAsync();
    const prev = path.join(dir, "places_overlay_previous.json");
    fs.mkdirSync(dir, { recursive: true });
    if (fs.existsSync(latest)) {
      fs.copyFileSync(latest, prev);
    }
    fs.writeFileSync(latest, JSON.stringify(overlay, null, 2));
    lastOverlayPersistAt = Date.now();
    lastOverlayPersistResult = {
      overlay,
      latestPath: latest,
      previousPath: prev,
      revisionPath: latest,
      reused: false,
    };
    return lastOverlayPersistResult;
  })();
  try {
    return await overlayPersistInFlight;
  } finally {
    overlayPersistInFlight = null;
  }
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
  const catalogHints = [];
  const intelHints = [];
  for (const exp of listExperiences(cityId)) {
    const verified =
      exp.itineraryReady === true || exp.operationalFactsVerified === true;
    if (!verified || exp.rejected || !exp.name) continue;
    if (/\{\{|data\.title/i.test(exp.name) || isChromeCandidate(exp.name)) continue;
    if (isClosedOrStaleDiningName(exp.name)) continue;
    if (
      isExcludedFromCustomerRecommendations(exp.name, cityId, {
        title: exp.name,
        category: exp.category,
        location: exp.geo?.area || exp.practical?.area || "",
        description: exp.whySpecial || exp.description || "",
        lat: exp.geo?.lat,
        lng: exp.geo?.lng,
        operatingStatus: exp.operatingStatus,
        recommendable: exp.recommendable,
      })
    ) {
      continue;
    }
    const inCatalog = isInExistingCatalog(exp.name);
    const hint = {
      id: inCatalog
        ? resolveCatalogPlace(exp.name)?.id || exp.id
        : `intel-${cityId}-${exp.id}`,
      title: exp.name,
      category: exp.category || "discovery",
      location: exp.geo?.area || exp.practical?.area || cityId,
      description: exp.whySpecial || exp.description || exp.note || "",
      moodTags: (exp.bestFor || []).slice(0, 4),
      verified: true,
      outsideCatalog: exp.outsideExistingCatalog === true,
      source: inCatalog ? "trusted_catalog" : "intelligence_verified",
    };
    const hintKey = String(exp.name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
    if (
      catalogHints.some((h) => h._k === hintKey) ||
      intelHints.some((h) => h._k === hintKey)
    ) {
      continue;
    }
    hint._k = hintKey;
    if (inCatalog) catalogHints.push(hint);
    else intelHints.push(hint);
  }
  for (const h of [...catalogHints, ...intelHints]) delete h._k;
  const catalogSlots = Math.max(1, Math.ceil(limit * 0.65));
  const intelSlots = Math.max(0, limit - Math.min(catalogSlots, catalogHints.length));
  return [
    ...catalogHints.slice(0, catalogSlots),
    ...intelHints.slice(0, intelSlots),
  ].slice(0, limit);
}
