/**
 * Autonomous photography discovery / verification / remote publication.
 * Destination-neutral. Multi-source licensed acquisition with adaptive retry.
 *
 * Authorized sources: Wikimedia Commons, Openverse, NPS, Unsplash,
 * Smithsonian CC0 when credentialed, Pexels when credentialed.
 * Merchant-provided photos stay awaiting_permission.
 * Never assume public web images are commercially reusable.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadCatalogTitles } from "./catalog_index.mjs";
import {
  LUXORA_INTELLIGENCE_AUTH,
  researchEligibleCityIds,
  destinationById,
} from "./destination_registry.mjs";
import { loadRegistryDoc, listDestinations, patchDestination } from "./destination_registry_store.mjs";
import { loadPlacesOverlay, persistPlacesOverlayAsync } from "./knowledge_bridge.mjs";
import { intelligenceRoot } from "./knowledge_store.mjs";
import { isClosedOrStaleDiningName } from "./dining_venue_facts.mjs";
import { isExcludedFromCustomerRecommendations } from "./knowledge_maintenance.mjs";
import { resolvePhotographyCityId } from "./photography_geo.mjs";
import {
  titleTokens,
  nextUntriedStrategy,
  recordSearchOutcome,
  shouldAttemptEntity,
  markSearchExhausted,
} from "./photography_search.mjs";
import {
  activePhotographyProviders,
  photographyProviderStatus,
  remainingProviderBudget,
  searchPhotographyProvider,
  trackUnsplashDownload,
  unsplashConfigured,
} from "./photography_sources.mjs";
async function syncHeroImagery() {
  try {
    const { syncDestinationImageryFromPhotography } = await import("./destination_onboarding.mjs");
    return syncDestinationImageryFromPhotography();
  } catch {
    return [];
  }
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "../../../..");
export const LAKE_EOLA_PHOTO_ID = "7zLvXcOcu74";
export const NEUTRAL_PLACEHOLDER_PHOTO_ID = "luxora-neutral";
const DEFAULT_GENERIC_IDS = new Set([LAKE_EOLA_PHOTO_ID, NEUTRAL_PLACEHOLDER_PHOTO_ID]);
const SCHEMA = "luxora_photography_registry_v1";
const MANIFEST_SCHEMA = "luxora_photo_manifest_v1";
const PUBLISHABLE = new Set([
  "verified_published",
  "improved",
  "founder_forced",
  "restored",
  "catalog_bundled",
]);
const PREVIEW_CITY_IDS = new Set(["frankenmuth", "wisconsin-dells", "charleston"]);
const AUTHENTIC_STATUSES = new Set([
  "verified_published",
  "improved",
  "founder_forced",
  "restored",
  "catalog_bundled",
]);
const GENERIC_ATTRACTION_RE = /attraction|adventure|family|historic|museum|park|springs/;
let featuredSurfaceCache = null;

function ensureDir(p) {
  fs.mkdirSync(p, { recursive: true });
}

function writeJson(fp, obj) {
  ensureDir(path.dirname(fp));
  fs.writeFileSync(fp, JSON.stringify(obj, null, 2));
}

function readJson(fp, fallback = null) {
  try {
    if (!fs.existsSync(fp)) return fallback;
    return JSON.parse(fs.readFileSync(fp, "utf8"));
  } catch {
    return fallback;
  }
}

function photographyRoot() {
  return path.join(intelligenceRoot(), "photography");
}

function registryPath() {
  return path.join(photographyRoot(), "registry.json");
}

function manifestPath() {
  return path.join(photographyRoot(), "manifest.json");
}

function eventsPath() {
  return path.join(photographyRoot(), "events.jsonl");
}

function operationsPath() {
  return path.join(photographyRoot(), "operations.json");
}

function emptyRegistry() {
  return {
    schema: SCHEMA,
    contentVersion: 1,
    updatedAtUtc: new Date().toISOString(),
    authorization: LUXORA_INTELLIGENCE_AUTH,
    photos: {},
    assignments: {},
    recentImprovements: [],
    founderOverrides: {},
    searchState: {},
  };
}

export function loadPhotographyRegistry() {
  const doc = readJson(registryPath(), emptyRegistry());
  doc.searchState = doc.searchState || {};
  doc.photos = doc.photos || {};
  doc.assignments = doc.assignments || {};
  return doc;
}

function saveRegistry(doc) {
  doc.updatedAtUtc = new Date().toISOString();
  doc.contentVersion = Number(doc.contentVersion || 0) + 1;
  writeJson(registryPath(), doc);
  writeJson(path.join(photographyRoot(), "registry_previous.json"), doc);
  return doc;
}

function appendEvent(row) {
  ensureDir(photographyRoot());
  fs.appendFileSync(
    eventsPath(),
    `${JSON.stringify({ atUtc: new Date().toISOString(), ...row })}\n`,
  );
}

function entityKey(type, id) {
  return `${type}:${id}`;
}

function idsFromDartMap(text, constName) {
  const re = new RegExp(`const ${constName} = <String, String>\\{([\\s\\S]*?)\\};`);
  const m = String(text || "").match(re);
  const ids = [];
  if (!m) return ids;
  for (const hit of m[1].matchAll(/'[^']+'\s*:\s*'([^']+)'/g)) ids.push(hit[1]);
  return ids;
}

function loadFeaturedSurfaceIds() {
  if (featuredSurfaceCache) return featuredSurfaceCache;
  const ids = new Set();
  try {
    const catalogFp = path.join(REPO, "lib/data/curated_places_catalog.dart");
    if (fs.existsSync(catalogFp)) {
      const text = fs.readFileSync(catalogFp, "utf8");
      for (const id of idsFromDartMap(text, "kFeedItemPlaceIds")) ids.add(id);
      for (const id of idsFromDartMap(text, "kGemPlaceIds")) ids.add(id);
      for (const id of idsFromDartMap(text, "kItineraryMomentPlaceIds")) ids.add(id);
    }
  } catch {
    /* featured dart maps optional */
  }
  const packDir = path.join(REPO, "assets", "city_packs");
  try {
    if (fs.existsSync(packDir)) {
      for (const f of fs.readdirSync(packDir)) {
        if (!f.startsWith("city_pack_") || !f.endsWith(".json")) continue;
        const pack = readJson(path.join(packDir, f), {});
        for (const key of [
          "featuredExperiences",
          "featuredHotels",
          "featuredRestaurants",
          "featuredTicketDeals",
          "featuredHotelIntel",
        ]) {
          for (const id of pack[key] || []) if (id) ids.add(id);
        }
        for (const id of Object.values(pack.feedItemPlaceIds || {})) if (id) ids.add(id);
        for (const id of Object.values(pack.gemPlaceIds || {})) if (id) ids.add(id);
      }
    }
  } catch {
    /* city pack featured lists optional */
  }
  featuredSurfaceCache = ids;
  return ids;
}

export function assignmentCountsAsAuthentic(assignment) {
  if (!assignment) return false;
  if (assignment.genericStock === true || assignment.status === "generic_stock") return false;
  if (
    assignment.status === "missing" ||
    assignment.status === "founder_rejected" ||
    assignment.status === "closed_or_invalid" ||
    !assignment.unsplashId
  ) {
    return false;
  }
  if (assignment.status === "awaiting_verification" || assignment.status === "awaiting_permission") {
    return false;
  }
  if (assignment.unsplashId === NEUTRAL_PLACEHOLDER_PHOTO_ID) return false;
  return AUTHENTIC_STATUSES.has(assignment.status) || assignmentCountsAsCovered(assignment);
}

function assignmentCountsAsCovered(assignment) {
  return Boolean(
    assignment?.unsplashId &&
      assignment.genericStock !== true &&
      assignment.status !== "generic_stock" &&
      assignment.status !== "missing" &&
      assignment.status !== "awaiting_verification" &&
      assignment.status !== "awaiting_permission" &&
      assignment.status !== "founder_rejected" &&
      assignment.status !== "closed_or_invalid",
  );
}

export function photographyAssignmentTransition(previous, next) {
  if (!previous || !next) return null;
  if (
    next.quality === "revoked_unrepresentative_or_non_image" &&
    previous.quality !== "revoked_unrepresentative_or_non_image"
  ) {
    return "photo_revoked";
  }
  const wasAuthentic = assignmentCountsAsAuthentic(previous);
  const nowGeneric = next.status === "generic_stock" || next.genericStock === true;
  if (wasAuthentic && nowGeneric) return "photo_reclassified";
  return null;
}

function decorateInventoryPriority(row, featuredIds) {
  const dest = row.cityId ? destinationById(row.cityId) : null;
  const publicationStatus = row.publicationStatus || dest?.publicationStatus || null;
  const onboarding =
    PREVIEW_CITY_IDS.has(row.cityId) ||
    (publicationStatus && publicationStatus !== "published_production");
  const featured =
    featuredIds.has(row.entityId) ||
    row.catalogSource === "curated" ||
    row.entityType === "hotel" ||
    row.entityType === "deal";
  const diningOrStay =
    row.entityType === "hotel" ||
    row.category === "hotel" ||
    /dining|restaurant/.test(row.category || "");
  const conceptCSurface =
    row.entityType === "destination" || featured || diningOrStay || featuredIds.has(row.entityId);
  return {
    ...row,
    publicationStatus,
    featured: featured === true,
    conceptCSurface: conceptCSurface === true,
    onboarding: onboarding === true,
  };
}

function utcHourKey(ms) {
  return new Date(ms).toISOString().slice(0, 13);
}

export function summarizePhotographyAcquisition(events, nowMs = Date.now(), { completedHourCount = 6 } = {}) {
  const rows = Array.isArray(events) ? events : [];
  const improved = rows.filter((e) => e.kind === "photo_improved");
  const revoked = rows.filter((e) => e.kind === "photo_revoked");
  const reclassified = rows.filter((e) => e.kind === "photo_reclassified");
  const currentHour = utcHourKey(nowMs);
  const hourAgo = nowMs - 3600_000;
  const dayAgo = nowMs - 86400_000;
  const inWindow = (list, since) => list.filter((e) => Date.parse(e.atUtc) >= since);
  const byHour = {};
  for (const e of improved) {
    const key = String(e.atUtc || "").slice(0, 13);
    if (!key) continue;
    byHour[key] = (byHour[key] || 0) + 1;
  }
  const completedHours = [];
  const now = new Date(nowMs);
  for (let i = completedHourCount; i >= 1; i -= 1) {
    const d = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), now.getUTCHours() - i),
    );
    const hourUtc = d.toISOString().slice(0, 13);
    completedHours.push({ hourUtc, newlyAcquired: byHour[hourUtc] || 0 });
  }
  const sustainedPerHour = completedHours.length
    ? completedHours.reduce((n, row) => n + row.newlyAcquired, 0) / completedHours.length
    : 0;
  let consecutiveCompletedHoursWithAcquisition = 0;
  for (let i = completedHours.length - 1; i >= 0; i -= 1) {
    if (completedHours[i].newlyAcquired > 0) consecutiveCompletedHoursWithAcquisition += 1;
    else break;
  }
  const hoursWithAcquisition = completedHours.filter((row) => row.newlyAcquired > 0).length;
  const sustainedDemonstrated = consecutiveCompletedHoursWithAcquisition >= 3;
  const currentUtcHour = byHour[currentHour] || 0;
  const rollingHour = inWindow(improved, hourAgo).length;
  const newlyAcquiredDay = inWindow(improved, dayAgo).length;
  return {
    newlyAcquired: {
      lifetime: improved.length,
      currentUtcHour,
      rollingHour,
      perDay: newlyAcquiredDay,
    },
    revoked: {
      lifetime: revoked.length,
      perDay: inWindow(revoked, dayAgo).length,
    },
    reclassified: {
      lifetime: reclassified.length,
      perDay: inWindow(reclassified, dayAgo).length,
    },
    burst: {
      currentUtcHour,
      rollingHour,
      note: "Current UTC hour and rolling 60-minute counts are bursts, not sustained rates.",
    },
    sustained: {
      perHour: Math.round(sustainedPerHour * 10) / 10,
      perDay: Math.round(sustainedPerHour * 24 * 10) / 10,
      windowCompletedHours: completedHourCount,
      completedHours,
      hoursWithAcquisition,
      consecutiveCompletedHoursWithAcquisition,
      demonstrated: sustainedDemonstrated,
      reason: sustainedDemonstrated
        ? "multi_hour_completed_acquisition"
        : "awaiting_multi_hour_overnight_evidence",
    },
    perHour: rollingHour,
    perDay: newlyAcquiredDay,
    lastImprovedAtUtc: improved.length ? improved[improved.length - 1].atUtc : null,
  };
}

function isClosedOrInvalid(entity) {
  const title = entity?.title || "";
  if (!title) return true;
  if (isClosedOrStaleDiningName(title)) return true;
  if (
    isExcludedFromCustomerRecommendations(title, entity.cityId, {
      title,
      name: title,
      category: entity.category,
      location: entity.location || "",
    })
  ) {
    return true;
  }
  return entity.isActive === false;
}

function inventoryEntities() {
  const out = [];
  const seen = new Set();

  function add(row) {
    if (!row?.entityId || seen.has(row.key)) return;
    seen.add(row.key);
    out.push(row);
  }

  const registryDoc = loadRegistryDoc();
  for (const d of registryDoc.destinations || []) {
    if (String(d.destinationId || "").startsWith("test-")) continue;
    add({
      key: entityKey("destination", d.destinationId),
      entityType: "destination",
      entityId: d.destinationId,
      cityId: d.destinationId,
      title: d.city || d.destinationId,
      category: "destination_hero",
      unsplashId: d.imagery?.unsplashId || null,
      region: d.region || null,
      publicationStatus: d.publicationStatus || null,
      customerVisible: d.publicationStatus === "published_production",
      lat: d.geo?.hubLat ?? null,
      lng: d.geo?.hubLng ?? null,
    });
  }
  if (!(registryDoc.destinations || []).length) {
    for (const cityId of researchEligibleCityIds()) {
      const d = destinationById(cityId);
      add({
        key: entityKey("destination", cityId),
        entityType: "destination",
        entityId: cityId,
        cityId,
        title: d?.cityName || d?.city || cityId,
        category: "destination_hero",
        unsplashId: null,
        customerVisible: true,
      });
    }
  }

  const catalog = loadCatalogTitles();
  for (const row of catalog.byNorm.values()) {
    if (!row.id) continue;
    const mapped = resolvePhotographyCityId({
      location: row.location,
      lat: row.lat,
      lng: row.lng,
    });
    add({
      key: entityKey("place", row.id),
      entityType: "place",
      entityId: row.id,
      cityId: mapped.cityId,
      cityMapMethod: mapped.method,
      title: row.title,
      category: row.category || "attraction",
      unsplashId: row.unsplash || null,
      location: row.location || null,
      lat: row.lat ?? null,
      lng: row.lng ?? null,
      isActive: row.isActive !== false,
      customerVisible: true,
      catalogSource: row.source || null,
    });
  }

  const hotelFiles = [
    ["lib/data/hotels_catalog.dart", "orlando"],
    ["lib/data/miami/miami_hotels_catalog.dart", "miami"],
    ["lib/data/naples/naples_hotels_catalog.dart", "naples"],
    ["lib/data/destin_30a/destin_30a_hotels_catalog.dart", "destin-30a"],
    ["lib/data/florida_keys/florida_keys_hotels_catalog.dart", "florida-keys"],
    ["lib/data/tampa_bay/tampa_bay_hotels_catalog.dart", "tampa-bay"],
    ["lib/data/st_augustine/st_augustine_hotels_catalog.dart", "st-augustine"],
    ["lib/data/nyc/nyc_hotels_catalog.dart", "nyc"],
    ["lib/data/vegas/vegas_hotels_catalog.dart", "vegas"],
  ];
  for (const [rel, cityId] of hotelFiles) {
    const fp = path.join(REPO, rel);
    if (!fs.existsSync(fp)) continue;
    const text = fs.readFileSync(fp, "utf8");
    for (const block of text.split(/LuxHotel\(/).slice(1)) {
      const id = block.match(/id:\s*'([^']+)'/)?.[1];
      const name = block.match(/name:\s*'([^']+)'/)?.[1];
      const unsplash = block.match(/unsplashPhotoId:\s*'([^']+)'/)?.[1];
      if (!id || !name) continue;
      add({
        key: entityKey("hotel", id),
        entityType: "hotel",
        entityId: id,
        cityId,
        title: name,
        category: "hotel",
        unsplashId: unsplash || null,
        customerVisible: true,
      });
    }
  }

  const overlay = loadPlacesOverlay();
  for (const p of overlay?.places || []) {
    const id = p.external_id || p.id || p.place_id;
    if (!id) continue;
    const cityId = p.city_pack_id || p.city_id || p.cityId || p.luxora_intelligence?.cityId || null;
    const dest = cityId ? destinationById(cityId) : null;
    add({
      key: entityKey("place", id),
      entityType: "place",
      entityId: id,
      cityId,
      title: p.title || p.name || id,
      category: p.category || "discovery",
      unsplashId: p.unsplash_photo_id || p.unsplashPhotoId || null,
      location: p.location || null,
      lat: p.latitude ?? null,
      lng: p.longitude ?? null,
      overlay: true,
      publicationStatus: dest?.publicationStatus || null,
      customerVisible: dest?.publicationStatus === "published_production",
    });
  }

  const dealsRoot = path.join(REPO, ".local-luxora-server", "ticket-deals");
  const assetsDeals = path.join(REPO, "assets", "deals");
  for (const root of [dealsRoot, assetsDeals]) {
    if (!fs.existsSync(root)) continue;
    for (const f of fs.readdirSync(root)) {
      if (!f.startsWith("deals_") || !f.endsWith(".json")) continue;
      const cityId = f.replace(/^deals_/, "").replace(/\.json$/, "");
      const bundle = readJson(path.join(root, f), { deals: [] });
      for (const d of bundle.deals || []) {
        if (!d.id) continue;
        add({
          key: entityKey("deal", d.id),
          entityType: "deal",
          entityId: d.id,
          cityId: d.cityId || cityId,
          title: d.title || d.merchant || d.id,
          category: d.savingsCategory || d.category || "savings",
          unsplashId: d.unsplashPhotoId || d.unsplash_photo_id || null,
          customerVisible: !PREVIEW_CITY_IDS.has(d.cityId || cityId),
        });
      }
    }
  }

  const featuredIds = loadFeaturedSurfaceIds();
  return out.map((row) => decorateInventoryPriority(row, featuredIds));
}

function classifyAssignment(entity, usageCounts) {
  const id = entity.unsplashId;
  if (!id) {
    return { status: "missing", genericStock: false, quality: "missing" };
  }
  if (id === NEUTRAL_PLACEHOLDER_PHOTO_ID) {
    return { status: "missing", genericStock: false, quality: "neutral_placeholder" };
  }
  const lakeEolaMisuse =
    id === LAKE_EOLA_PHOTO_ID &&
    entity.entityType !== "destination" &&
    !/lake eola/i.test(entity.title || "");
  const lakeEolaWrongCity =
    id === LAKE_EOLA_PHOTO_ID && entity.cityId && entity.cityId !== "orlando";
  if (
    lakeEolaMisuse ||
    lakeEolaWrongCity ||
    DEFAULT_GENERIC_IDS.has(id) ||
    (usageCounts.get(id) || 0) >= 8
  ) {
    return { status: "generic_stock", genericStock: true, quality: "generic_stock" };
  }
  return { status: "catalog_bundled", genericStock: false, quality: "bundled_or_verified" };
}

function yieldEventLoop() {
  return new Promise((resolve) => setImmediate(resolve));
}

export async function rebuildPhotographyInventory() {
  const prev = loadPhotographyRegistry();
  const entities = inventoryEntities();
  await yieldEventLoop();
  const usageCounts = new Map();
  for (const e of entities) {
    if (!e.unsplashId) continue;
    usageCounts.set(e.unsplashId, (usageCounts.get(e.unsplashId) || 0) + 1);
  }

  const assignments = { ...prev.assignments };
  const liveKeys = new Set();
  let inventorySeen = 0;
  for (const e of entities) {
    if (++inventorySeen % 40 === 0) await yieldEventLoop();
    liveKeys.add(e.key);
    const override = prev.founderOverrides?.[e.key];
    const existing = assignments[e.key];
    const classified = classifyAssignment(e, usageCounts);
    const closed = isClosedOrInvalid(e);

    if (override?.action === "reject") {
      assignments[e.key] = {
        ...e,
        unsplashId: null,
        status: "founder_rejected",
        previousUnsplashId: e.unsplashId,
        genericStock: false,
        quality: "rejected",
        awaitingPermission: false,
        acquisitionEligible: false,
        closedOrInvalid: closed,
        updatedAtUtc: new Date().toISOString(),
      };
      continue;
    }
    if (override?.action === "force" && override.unsplashId) {
      assignments[e.key] = {
        ...e,
        unsplashId: override.unsplashId,
        status: "founder_forced",
        previousUnsplashId: e.unsplashId,
        genericStock: false,
        quality: "founder_approved",
        awaitingPermission: false,
        acquisitionEligible: false,
        closedOrInvalid: closed,
        updatedAtUtc: new Date().toISOString(),
      };
      continue;
    }
    if (override?.action === "restore" && override.unsplashId) {
      assignments[e.key] = {
        ...e,
        unsplashId: override.unsplashId,
        status: "restored",
        previousUnsplashId: existing?.unsplashId || null,
        genericStock: DEFAULT_GENERIC_IDS.has(override.unsplashId),
        quality: "restored",
        awaitingPermission: false,
        acquisitionEligible: false,
        closedOrInvalid: closed,
        updatedAtUtc: new Date().toISOString(),
      };
      continue;
    }

    if (
      existing &&
      ["verified_published", "improved", "awaiting_verification", "awaiting_permission"].includes(
        existing.status,
      ) &&
      existing.unsplashId &&
      existing.unsplashId !== LAKE_EOLA_PHOTO_ID &&
      (classified.status === "missing" || classified.status === "generic_stock")
    ) {
      const photo = prev.photos?.[existing.unsplashId];
      if (acquiredAssignmentFits(photo, { ...e, ...existing, title: e.title })) {
        assignments[e.key] = {
          ...existing,
          title: e.title,
          cityId: e.cityId || existing.cityId,
          category: e.category,
          customerVisible: e.customerVisible,
          overlay: e.overlay === true,
          closedOrInvalid: closed,
          acquisitionEligible: !closed,
          updatedAtUtc: new Date().toISOString(),
        };
        continue;
      }
    }

    if (existing?.status === "verified_published" || existing?.status === "improved") {
      const photo = prev.photos?.[existing.unsplashId];
      const stillFits = acquiredAssignmentFits(photo, { ...e, ...existing, title: e.title });
      if (!stillFits) {
        const fallback = e.overlay
          ? NEUTRAL_PLACEHOLDER_PHOTO_ID
          : existing.previousUnsplashId && existing.previousUnsplashId !== LAKE_EOLA_PHOTO_ID
            ? existing.previousUnsplashId
            : e.unsplashId && e.unsplashId !== LAKE_EOLA_PHOTO_ID
              ? e.unsplashId
              : e.overlay
                ? NEUTRAL_PLACEHOLDER_PHOTO_ID
                : null;
        const fallbackClass = classifyAssignment({ ...e, unsplashId: fallback }, usageCounts);
        assignments[e.key] = {
          ...e,
          unsplashId: fallback,
          status: closed
            ? "closed_or_invalid"
            : !fallback || fallback === NEUTRAL_PLACEHOLDER_PHOTO_ID
              ? "missing"
              : fallbackClass.status,
          previousUnsplashId: existing.unsplashId,
          genericStock: fallbackClass.genericStock,
          quality: "revoked_unrepresentative_or_non_image",
          awaitingPermission: false,
          closedOrInvalid: closed,
          acquisitionEligible: !closed,
          historicalPhotoId: closed ? existing.unsplashId : null,
          updatedAtUtc: new Date().toISOString(),
        };
        continue;
      }
      assignments[e.key] = {
        ...existing,
        title: e.title,
        cityId: e.cityId || existing.cityId,
        category: e.category,
        customerVisible: e.customerVisible,
        overlay: e.overlay === true,
        closedOrInvalid: closed,
        acquisitionEligible: !closed,
        updatedAtUtc: new Date().toISOString(),
      };
      continue;
    }

    const destPhoto = e.entityType === "destination" ? prev.photos?.[e.unsplashId] : null;
    const destConflict =
      e.entityType === "destination" &&
      destPhoto &&
      DEST_CONFLICTS[e.cityId] &&
      DEST_CONFLICTS[e.cityId].test(`${destPhoto.description || ""} ${destPhoto.hotlinkUrl || ""}`);
    assignments[e.key] = {
      ...e,
      unsplashId: destConflict ? null : e.unsplashId,
      status: closed ? "closed_or_invalid" : destConflict ? "missing" : classified.status,
      previousUnsplashId: destConflict ? e.unsplashId : existing?.previousUnsplashId || null,
      genericStock: destConflict ? false : classified.genericStock,
      quality: destConflict ? "revoked_unrepresentative_or_non_image" : classified.quality,
      awaitingPermission: existing?.awaitingPermission === true,
      closedOrInvalid: closed,
      acquisitionEligible: !closed,
      historicalPhotoId: closed ? e.unsplashId || existing?.unsplashId || null : null,
      updatedAtUtc: new Date().toISOString(),
    };
  }

  for (const [key, row] of Object.entries(assignments)) {
    if (!liveKeys.has(key) && row) {
      assignments[key] = {
        ...row,
        acquisitionEligible: false,
        retainedHistorically: true,
      };
    }
  }

  const transitionEvents = [];
  for (const [key, nextRow] of Object.entries(assignments)) {
    const kind = photographyAssignmentTransition(prev.assignments?.[key], nextRow);
    if (!kind) continue;
    transitionEvents.push({
      kind,
      entityKey: key,
      from: prev.assignments?.[key]?.unsplashId || null,
      to: nextRow?.unsplashId || null,
      previousStatus: prev.assignments?.[key]?.status || null,
      nextStatus: nextRow?.status || null,
      previousQuality: prev.assignments?.[key]?.quality || null,
      nextQuality: nextRow?.quality || null,
    });
  }

  const next = {
    ...prev,
    assignments,
    photos: prev.photos || {},
    recentImprovements: prev.recentImprovements || [],
    founderOverrides: prev.founderOverrides || {},
    searchState: prev.searchState || {},
  };
  saveRegistry(next);
  publishPhotoManifest(next);
  for (const ev of transitionEvents) appendEvent(ev);
  for (const dest of listDestinations()) {
    const assignment = next.assignments[`destination:${dest.destinationId}`];
    if (!assignment) continue;
    if (assignment.quality !== "revoked_unrepresentative_or_non_image") continue;
    if (dest.imagery?.unsplashId && dest.imagery.unsplashId === assignment.previousUnsplashId) {
      try {
        patchDestination(
          dest.destinationId,
          {
            imagery: {
              ...(dest.imagery || {}),
              unsplashId: assignment.unsplashId || null,
              photographyStatus: assignment.status,
            },
          },
          { actor: "photography_registry_sync" },
        );
      } catch {
        /* destination imagery correction best-effort */
      }
    }
  }
  return coverageReport(next);
}

function emptyBucket() {
  return {
    requiring: 0,
    authentic: 0,
    genericStock: 0,
    missing: 0,
    awaiting: 0,
    closedOrInvalid: 0,
    coveragePct: 0,
  };
}

function tally(bucket, a) {
  bucket.requiring += 1;
  if (a.closedOrInvalid || a.status === "closed_or_invalid") {
    bucket.closedOrInvalid += 1;
  }
  if (a.status === "missing" || a.status === "founder_rejected" || a.status === "closed_or_invalid" || !a.unsplashId) {
    bucket.missing += 1;
  } else if (a.status === "generic_stock" || a.genericStock === true) {
    bucket.genericStock += 1;
  } else if (a.status === "awaiting_verification" || a.status === "awaiting_permission") {
    bucket.awaiting += 1;
  } else {
    bucket.authentic += 1;
  }
}

export function coverageReport(doc = loadPhotographyRegistry()) {
  const byCity = {};
  const byType = {};
  const hero = emptyBucket();
  const venue = emptyBucket();
  const customerVisible = emptyBucket();
  const expansion = emptyBucket();
  const rows = Object.values(doc.assignments || {});
  let requiring = 0;
  let authentic = 0;
  let generic = 0;
  let missing = 0;
  let awaiting = 0;
  let improved = 0;
  let unmapped = 0;
  let closed = 0;

  for (const a of rows) {
    if (a.retainedHistorically) continue;
    if (String(a.cityId || a.entityId || "").startsWith("test-")) continue;
    requiring += 1;
    const city = a.cityId || "unknown";
    if (!a.cityId) unmapped += 1;
    if (!byCity[city]) byCity[city] = { cityId: city, ...emptyBucket() };
    const type = a.entityType || "place";
    if (!byType[type]) byType[type] = { entityType: type, ...emptyBucket() };
    tally(byCity[city], a);
    tally(byType[type], a);
    if (a.entityType === "destination") tally(hero, a);
    else tally(venue, a);
    if (a.customerVisible !== false && !PREVIEW_CITY_IDS.has(a.cityId)) tally(customerVisible, a);
    if (PREVIEW_CITY_IDS.has(a.cityId)) tally(expansion, a);

    if (
      a.status === "missing" ||
      a.status === "founder_rejected" ||
      a.status === "closed_or_invalid" ||
      !a.unsplashId
    ) {
      missing += 1;
    } else if (a.status === "generic_stock" || a.genericStock === true) {
      generic += 1;
    } else if (a.status === "awaiting_verification" || a.status === "awaiting_permission") {
      awaiting += 1;
    } else {
      authentic += 1;
    }
    if (a.status === "improved" || a.status === "verified_published") improved += 1;
    if (a.closedOrInvalid) closed += 1;
  }

  const finish = (c) => {
    c.coveragePct = c.requiring === 0 ? 0 : Math.round((1000 * c.authentic) / c.requiring) / 10;
    return c;
  };
  for (const c of Object.values(byCity)) finish(c);
  for (const c of Object.values(byType)) finish(c);

  return {
    schema: "luxora_photography_coverage_v1",
    atUtc: new Date().toISOString(),
    totals: {
      requiringPhotography: requiring,
      authenticPhotographs: authentic,
      genericStockPlaceholders: generic,
      missingPhotographs: missing,
      awaitingVerificationOrPermission: awaiting,
      recentlyImproved: (doc.recentImprovements || []).length,
      improvedAssignments: improved,
      unmappedCityRecords: unmapped,
      closedOrInvalid: closed,
      coveragePct: requiring === 0 ? 0 : Math.round((1000 * authentic) / requiring) / 10,
      photoMetadataN: Object.keys(doc.photos || {}).length,
      contentVersion: doc.contentVersion || 0,
    },
    destinationHeroCoverage: finish(hero),
    venueCoverage: finish(venue),
    customerVisibleCoverage: finish(customerVisible),
    expansionCityCoverage: finish(expansion),
    byCity: Object.values(byCity).sort((a, b) => String(a.cityId).localeCompare(String(b.cityId))),
    byType: Object.values(byType).sort((a, b) => String(a.entityType).localeCompare(String(b.entityType))),
    recentImprovements: (doc.recentImprovements || []).slice(0, 40),
  };
}

export function publishPhotoManifest(doc = loadPhotographyRegistry()) {
  const photos = {};
  for (const [id, meta] of Object.entries(doc.photos || {})) {
    if (!meta?.hotlinkUrl) continue;
    photos[id] = {
      id,
      hotlinkUrl: meta.hotlinkUrl,
      thumbUrl: meta.thumbUrl || meta.hotlinkUrl,
      photographerName: meta.photographerName,
      photographerProfileUrl: meta.photographerProfileUrl,
      unsplashPhotoPageUrl: meta.unsplashPhotoPageUrl || meta.photographerProfileUrl,
      downloadLocation: meta.downloadLocation || meta.unsplashPhotoPageUrl || meta.hotlinkUrl,
      license: meta.license || "unsplash_api",
      licenseUrl: meta.licenseUrl || null,
      source: meta.source || "unsplash",
      sourceName: meta.sourceName || (meta.source === "unsplash" || !meta.source ? "Unsplash" : meta.source),
      sourceHomeUrl: meta.sourceHomeUrl || null,
      attributionRequired: meta.attributionRequired !== false,
      commercialUse: meta.commercialUse !== false,
      shareAlike: meta.shareAlike === true,
      redistribution: meta.redistribution || null,
      governmentWorkNotice: meta.governmentWorkNotice || null,
    };
  }

  const assignments = {};
  for (const [key, a] of Object.entries(doc.assignments || {})) {
    if (!a.unsplashId) continue;
    if (!PUBLISHABLE.has(a.status)) continue;
    if (a.unsplashId === LAKE_EOLA_PHOTO_ID && a.cityId && a.cityId !== "orlando") continue;
    if (a.unsplashId === NEUTRAL_PLACEHOLDER_PHOTO_ID) continue;
    if (!photos[a.unsplashId] && a.status !== "catalog_bundled") continue;
    assignments[key] = {
      entityType: a.entityType,
      entityId: a.entityId,
      cityId: a.cityId,
      unsplashId: a.unsplashId,
      status: a.status,
    };
  }

  const manifest = {
    schema: MANIFEST_SCHEMA,
    contentVersion: doc.contentVersion || 1,
    updatedAtUtc: new Date().toISOString(),
    photos,
    assignments,
  };
  writeJson(manifestPath(), manifest);
  writeJson(path.join(REPO, ".local-luxora-server", "photo-manifest", "manifest.json"), manifest);
  return manifest;
}

export function loadPhotoManifest() {
  return (
    readJson(manifestPath(), null) ||
    readJson(path.join(REPO, ".local-luxora-server", "photo-manifest", "manifest.json"), {
      schema: MANIFEST_SCHEMA,
      contentVersion: 0,
      photos: {},
      assignments: {},
    })
  );
}

export function photoLooksLikeImage(photo) {
  const blob = `${photo?.description || ""} ${photo?.hotlinkUrl || ""} ${photo?.thumbUrl || ""} ${photo?.unsplashPhotoPageUrl || ""}`.toLowerCase();
  if (!photo?.hotlinkUrl) return false;
  if (/\.(pdf|svg|webm|ogv|djvu)(\?|$)/i.test(blob) || blob.includes("application/pdf") || /\.pdf\.jpg/i.test(blob)) {
    return false;
  }
  return true;
}

export function photographyIdentityText(photo) {
  let desc = String(photo?.description || "");
  desc = desc.replace(
    /\b(?:photo|photograph|picture|image)s?\s+(?:taken\s+)?by\b[^.]*\.?/gi,
    " ",
  );
  return `${desc} ${photo?.unsplashPhotoPageUrl || ""} ${photo?.hotlinkUrl || ""} ${photo?.thumbUrl || ""}`.toLowerCase();
}

const FOREIGN_PLACE_RE =
  /\b(australia|adelaide|spain|españa|italy|italia|france|mexico|portugal|canada|england|scotland|ireland|germany|japan|china)\b/i;
const DEST_CONFLICTS = {
  "wisconsin-dells": /\b(apostle islands|lake superior|devils island|door county|milwaukee)\b/i,
  naples: /\b(italy|italia|napoli|campania|citt[aà] di napoli)\b/i,
};
const OTHER_CITY_RE = /\b(tallahassee|jacksonville|gainesville|pensacola|adelaide)\b/i;
const US_STATES = [
  "alabama","alaska","arizona","arkansas","california","colorado","connecticut","delaware","florida","georgia","hawaii","idaho","illinois","indiana","iowa","kansas","kentucky","louisiana","maine","maryland","massachusetts","michigan","minnesota","mississippi","missouri","montana","nebraska","nevada","new hampshire","new jersey","new mexico","new york","north carolina","north dakota","ohio","oklahoma","oregon","pennsylvania","rhode island","south carolina","south dakota","tennessee","texas","utah","vermont","virginia","washington","west virginia","wisconsin","wyoming",
];

export function geoPlausible(photo, entity) {
  if (!photoLooksLikeImage(photo)) return false;
  if (/\b(promotional mention|unverified)\b/i.test(String(entity.title || ""))) return false;
  const dest = entity.cityId ? destinationById(entity.cityId) : null;
  const blob = photographyIdentityText(photo);
  const tokens = titleTokens(entity.title);
  const tokenHits = tokens.filter((t) => blob.includes(t)).length;
  if (
    /dining|restaurant/.test(String(entity.category || "")) &&
    /\b(zoo|metrozoo|dragon)\b/i.test(blob) &&
    !/\b(restaurant|kitchen|steakhouse|bistro|cafe|dining)\b/i.test(blob)
  ) {
    return false;
  }
  if (!dest) return tokenHits > 0;
  const city = String(dest.city || dest.cityName || "").toLowerCase();
  const region = String(dest.region || "").toLowerCase();
  if (/united states|usa/i.test(dest.country || "United States") && FOREIGN_PLACE_RE.test(blob)) {
    return false;
  }
  if (DEST_CONFLICTS[entity.cityId] && DEST_CONFLICTS[entity.cityId].test(blob)) {
    return false;
  }
  const cityName = String(dest.city || dest.cityName || "").toLowerCase();
  if (OTHER_CITY_RE.test(blob) && cityName && !blob.includes(cityName)) {
    return false;
  }
  let coordsOk = false;
  if (Number.isFinite(photo.lat) && Number.isFinite(photo.lng) && dest.geo) {
    const dLat = ((photo.lat - dest.geo.hubLat) * Math.PI) / 180;
    const dLng = ((photo.lng - dest.geo.hubLng) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((photo.lat * Math.PI) / 180) *
        Math.cos((dest.geo.hubLat * Math.PI) / 180) *
        Math.sin(dLng / 2) ** 2;
    const miles = 3958.8 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    if (miles <= (dest.geo.radiusMiles || 40) + 40) coordsOk = true;
    if (miles > (dest.geo.radiusMiles || 40) + 80) return false;
  }
  const cityParts = city.split(/[^a-z0-9]+/).filter((t) => t.length > 3 && t !== "city" && t !== "bay");
  const mentionsCity =
    Boolean(city && blob.includes(city)) ||
    (tokenHits > 0 && cityParts.some((t) => blob.includes(t)));
  const mentionsRegion = Boolean(region && blob.includes(region));
  for (const state of US_STATES) {
    if (state !== region && blob.includes(state) && !mentionsCity) return false;
  }
  if (entity.entityType === "destination") {
    return mentionsCity || mentionsRegion || coordsOk || tokenHits > 0;
  }
  // Venue photos must name the venue. Destination city, hub coordinates, or
  // regional evidence plus a strong venue-name match can confirm the place.
  if (tokenHits <= 0) return false;
  if (mentionsCity || coordsOk) return true;
  if (mentionsRegion && tokenHits >= 2) return true;
  return tokenHits >= 3;
}

function acquiredAssignmentFits(photo, entity) {
  if (!photo) return true;
  if (!photoLooksLikeImage(photo)) return false;
  const blob = photographyIdentityText(photo);
  if (DEST_CONFLICTS[entity.cityId] && DEST_CONFLICTS[entity.cityId].test(blob)) return false;
  if (!photo.source || photo.source === "unsplash") {
    if (entity.entityType === "destination") return true;
    return geoPlausible(photo, entity);
  }
  return geoPlausible(photo, entity);
}

function relevanceScore(photo, entity) {
  const blob = `${photographyIdentityText(photo)} ${entity.title || ""}`.toLowerCase();
  const tokens = titleTokens(entity.title);
  let hits = 0;
  for (const t of tokens) {
    if (blob.includes(t)) hits += 1;
  }
  const city = String(entity.cityId || "").replace(/-/g, " ");
  if (city && blob.includes(city)) hits += 2;
  const dest = entity.cityId ? destinationById(entity.cityId) : null;
  if (dest?.city && blob.includes(String(dest.city).toLowerCase())) hits += 2;
  if (dest?.region && blob.includes(String(dest.region).toLowerCase())) hits += 1;
  if (entity.entityType === "destination" && dest?.city && blob.includes(String(dest.city).toLowerCase())) {
    hits += 2;
  }
  return hits;
}

function publishMinScore(entity) {
  if (entity.entityType === "destination") return 2;
  if (entity.overlay || /restaurant|dining|hotel/.test(entity.category || "")) return 2;
  return 2;
}

export function photographyPriorityScore(a) {
  let score = 0;
  const missingHero =
    a.entityType === "destination" &&
    (a.status === "missing" || a.status === "generic_stock" || !a.unsplashId);
  if (a.entityType === "destination") score += missingHero ? 20000 : 12000;

  const venue = a.entityType !== "destination";
  const genericAttractionBacklog =
    venue &&
    a.featured !== true &&
    a.overlay !== true &&
    a.catalogSource !== "curated" &&
    a.entityType !== "hotel" &&
    a.entityType !== "deal" &&
    GENERIC_ATTRACTION_RE.test(a.category || "");
  if (venue) score += genericAttractionBacklog ? 2000 : 5000;

  if (a.featured === true) score += 1800;
  if (a.conceptCSurface === true) score += 700;
  if (a.onboarding === true || PREVIEW_CITY_IDS.has(a.cityId)) score += 1100;
  if (a.publicationStatus === "published_production" || a.customerVisible === true) score += 350;
  if (a.overlay) score += 250;
  if (/dining|restaurant/.test(a.category || "")) score += 180;
  if (a.entityType === "hotel" || a.category === "hotel") score += 160;
  if (a.entityType === "deal") score += 60;
  if (a.status === "generic_stock") score += 40;
  if (a.status === "missing") score += 30;
  if (!a.cityId) score += 10;
  return score;
}

function adaptiveDiscoveryLimit() {
  const providers = photographyProviderStatus();
  const remaining = Object.values(providers).reduce(
    (n, p) => n + (p.active ? Number(p.remainingThisHour || 0) : 0),
    0,
  );
  if (remaining <= 0) return 0;
  return Math.max(2, Math.min(16, Math.floor(remaining / 6)));
}

export async function discoverPhotoForEntity(entity, { publishMinScore: minScore } = {}) {
  let lastFailure = { ok: false, reason: "no_results", entityKey: entity.key };
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const doc = loadPhotographyRegistry();
    const state = doc.searchState[entity.key] || {};
    const providers = activePhotographyProviders({ entity });
    if (!providers.length) {
      return { ok: false, reason: "no_provider_capacity", entityKey: entity.key };
    }
    const next = nextUntriedStrategy(entity, state, providers);
    if (!next) {
      doc.searchState[entity.key] = markSearchExhausted(state);
      saveRegistry(doc);
      return { ok: false, reason: "strategies_exhausted", entityKey: entity.key };
    }

    const searched = await searchPhotographyProvider(next.provider, next.strategy.query, entity);
    const live = loadPhotographyRegistry();
    if (!searched.ok) {
      live.searchState[entity.key] = recordSearchOutcome(state, {
        fingerprint: next.fingerprint,
        provider: next.provider,
        query: next.strategy.query,
        strategyId: next.strategy.id,
        reason: searched.reason,
        ok: false,
      });
      saveRegistry(live);
      appendEvent({
        kind: "photo_search_failed",
        entityKey: entity.key,
        provider: next.provider,
        query: next.strategy.query,
        reason: searched.reason,
      });
      lastFailure = { ok: false, reason: searched.reason, entityKey: entity.key, provider: next.provider };
      continue;
    }

    for (const rej of searched.rejections || []) {
      appendEvent({
        kind: "photo_license_rejected",
        entityKey: entity.key,
        provider: next.provider,
        reason: rej.reason,
        license: rej.license || null,
      });
    }

    let best = null;
    let bestScore = -1;
    for (const photo of searched.photos || []) {
      if (!geoPlausible(photo, entity)) continue;
      const score = relevanceScore(photo, entity);
      if (score > bestScore) {
        best = photo;
        bestScore = score;
      }
    }

    if (!best) {
      live.searchState[entity.key] = recordSearchOutcome(state, {
        fingerprint: next.fingerprint,
        provider: next.provider,
        query: next.strategy.query,
        strategyId: next.strategy.id,
        reason: searched.photos?.length ? "no_relevant_licensed_result" : "no_results",
        ok: false,
      });
      saveRegistry(live);
      appendEvent({
        kind: "photo_search_failed",
        entityKey: entity.key,
        provider: next.provider,
        query: next.strategy.query,
        reason: searched.photos?.length ? "no_relevant_licensed_result" : "no_results",
      });
      lastFailure = {
        ok: false,
        reason: searched.photos?.length ? "no_relevant_licensed_result" : "no_results",
        entityKey: entity.key,
        provider: next.provider,
        query: next.strategy.query,
      };
      continue;
    }

    return publishDiscoveredPhoto(entity, best, bestScore, next, state, minScore);
  }
  return lastFailure;
}

async function publishDiscoveredPhoto(entity, best, bestScore, next, state, minScore) {
  const live = loadPhotographyRegistry();
  const threshold = minScore ?? publishMinScore(entity);
  const publish = bestScore >= threshold;
  live.photos[best.id] = best;
  const prevId = entity.unsplashId || live.assignments[entity.key]?.unsplashId;
  live.assignments[entity.key] = {
    ...entity,
    unsplashId: best.id,
    previousUnsplashId: prevId || null,
    status: publish ? "improved" : "awaiting_verification",
    genericStock: false,
    quality: publish ? `${best.source || "licensed"}_search_verified` : "awaiting_human_or_corroboration",
    awaitingPermission: false,
    relevanceScore: bestScore,
    discoveryQuery: next.strategy.query,
    discoveryProvider: best.source || next.provider,
    license: best.license,
    updatedAtUtc: new Date().toISOString(),
  };
  live.searchState[entity.key] = recordSearchOutcome(state, {
    fingerprint: next.fingerprint,
    provider: next.provider,
    query: next.strategy.query,
    strategyId: next.strategy.id,
    reason: publish ? "published" : "awaiting_verification",
    ok: true,
  });
  if (publish) {
    live.recentImprovements = [
      {
        atUtc: new Date().toISOString(),
        entityKey: entity.key,
        title: entity.title,
        cityId: entity.cityId,
        from: prevId || null,
        to: best.id,
        score: bestScore,
        provider: best.source || next.provider,
        license: best.license,
      },
      ...(live.recentImprovements || []),
    ].slice(0, 100);
  }
  saveRegistry(live);
  publishPhotoManifest(live);
  if (publish && best.source === "unsplash") {
    await trackUnsplashDownload(best);
  }
  if (publish && entity.entityType === "destination") {
    await syncHeroImagery();
  }
  // Overlay refresh happens once at the end of the photography pass.
  // Rebuilding it after every published photo blocked the house API.
  appendEvent({
    kind: publish ? "photo_improved" : "photo_awaiting_verification",
    entityKey: entity.key,
    unsplashId: best.id,
    score: bestScore,
    provider: best.source || next.provider,
    license: best.license,
    query: next.strategy.query,
  });
  return { ok: true, published: publish, assignment: live.assignments[entity.key], photo: best, entityKey: entity.key };
}

export async function runPhotographyPass({
  cityId = null,
  discoveryLimit = null,
} = {}) {
  const reportBefore = await rebuildPhotographyInventory();
  const doc = loadPhotographyRegistry();
  const limit = discoveryLimit == null ? adaptiveDiscoveryLimit() : Math.max(0, Number(discoveryLimit) || 0);
  const targets = Object.values(doc.assignments || {})
    .filter((a) => {
      if (cityId && a.cityId !== cityId) return false;
      if (String(a.cityId || a.entityId || "").startsWith("test-")) return false;
      if (a.acquisitionEligible === false || a.closedOrInvalid) return false;
      if (a.retainedHistorically) return false;
      if (!shouldAttemptEntity(doc.searchState?.[a.key])) return false;
      return a.status === "missing" || a.status === "generic_stock" || a.status === "awaiting_verification";
    })
    .sort((a, b) => photographyPriorityScore(b) - photographyPriorityScore(a))
    .slice(0, limit);

  const results = [];
  for (const entity of targets) {
    if (entity.status === "catalog_bundled" || entity.status === "improved") continue;
    try {
      results.push(await discoverPhotoForEntity(entity));
    } catch (e) {
      results.push({
        ok: false,
        entityKey: entity.key,
        reason: e instanceof Error ? e.message : String(e),
      });
    }
  }

  await syncHeroImagery();
  try {
    await persistPlacesOverlayAsync();
  } catch {
    /* optional */
  }

  const reportAfter = coverageReport();
  const operations = photographyOperationsReport();
  return {
    schema: "luxora_photography_pass_v1",
    atUtc: new Date().toISOString(),
    cityId,
    discoveryLimit: limit,
    discoveryAttempted: targets.length,
    uniqueEntitiesAttempted: new Set(targets.map((t) => t.key)).size,
    results,
    coverageBefore: reportBefore.totals,
    coverageAfter: reportAfter.totals,
    unsplashConfigured: unsplashConfigured(),
    providers: photographyProviderStatus(),
    operations,
  };
}

export function founderPhotoAction({ entityKey, action, unsplashId = null } = {}) {
  if (!entityKey || !action) {
    return { ok: false, reason: "entityKey_and_action_required" };
  }
  const doc = loadPhotographyRegistry();
  const assignment = doc.assignments[entityKey];
  if (!assignment && action !== "force") {
    return { ok: false, reason: "assignment_not_found" };
  }

  doc.founderOverrides = doc.founderOverrides || {};
  if (action === "reject") {
    doc.founderOverrides[entityKey] = {
      action: "reject",
      atUtc: new Date().toISOString(),
      previousUnsplashId: assignment?.unsplashId || null,
    };
    if (assignment) {
      assignment.previousUnsplashId = assignment.unsplashId;
      assignment.unsplashId = null;
      assignment.status = "founder_rejected";
      assignment.updatedAtUtc = new Date().toISOString();
    }
  } else if (action === "approve" || action === "force") {
    const id = unsplashId || assignment?.unsplashId;
    if (!id) return { ok: false, reason: "unsplashId_required" };
    doc.founderOverrides[entityKey] = {
      action: "force",
      unsplashId: id,
      atUtc: new Date().toISOString(),
    };
    doc.assignments[entityKey] = {
      ...(assignment || {
        key: entityKey,
        entityType: entityKey.split(":")[0],
        entityId: entityKey.split(":").slice(1).join(":"),
      }),
      unsplashId: id,
      status: "founder_forced",
      genericStock: false,
      awaitingPermission: false,
      quality: "founder_approved",
      updatedAtUtc: new Date().toISOString(),
    };
  } else if (action === "restore") {
    const prev =
      unsplashId ||
      assignment?.previousUnsplashId ||
      doc.founderOverrides[entityKey]?.previousUnsplashId;
    if (!prev) return { ok: false, reason: "nothing_to_restore" };
    doc.founderOverrides[entityKey] = {
      action: "restore",
      unsplashId: prev,
      atUtc: new Date().toISOString(),
    };
    assignment.previousUnsplashId = assignment.unsplashId;
    assignment.unsplashId = prev;
    assignment.status = "restored";
    assignment.updatedAtUtc = new Date().toISOString();
  } else if (action === "request_merchant_photo") {
    if (!assignment) return { ok: false, reason: "assignment_not_found" };
    assignment.status = "awaiting_permission";
    assignment.awaitingPermission = true;
    assignment.updatedAtUtc = new Date().toISOString();
    doc.founderOverrides[entityKey] = {
      action: "request_merchant_photo",
      atUtc: new Date().toISOString(),
    };
  } else {
    return { ok: false, reason: "unknown_action" };
  }

  saveRegistry(doc);
  publishPhotoManifest(doc);
  appendEvent({ kind: `founder_${action}`, entityKey, unsplashId });
  return { ok: true, assignment: doc.assignments[entityKey], coverage: coverageReport(doc) };
}

export function photographyRequestForMerchant({ merchantName, cityId, entityKey = null } = {}) {
  return {
    schema: "luxora_merchant_photography_request_v1",
    atUtc: new Date().toISOString(),
    merchantName,
    cityId,
    entityKey,
    requestAuthorizedPhotography: true,
    requiredRights: [
      "commercial_display_in_luxora_app",
      "redistribution_via_cdn_hotlink_or_merchant_host",
      "attribution_if_required",
    ],
    note:
      "Ask the merchant for authorized business photography (hero + interior/exterior). Do not scrape social posts. Retain written usage permission before publish.",
    sendGated: true,
  };
}

function readEvents() {
  if (!fs.existsSync(eventsPath())) return [];
  return fs
    .readFileSync(eventsPath(), "utf8")
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => {
      try {
        return JSON.parse(line);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
}

export function photographyOperationsReport() {
  const doc = loadPhotographyRegistry();
  const coverage = coverageReport(doc);
  const events = readEvents();
  const now = Date.now();
  const improved = events.filter((e) => e.kind === "photo_improved");
  const failed = events.filter((e) => e.kind === "photo_search_failed");
  const rejected = events.filter((e) => e.kind === "photo_license_rejected");
  const lastImproved = improved.length ? improved[improved.length - 1] : null;
  const hoursSinceLast = lastImproved
    ? (now - Date.parse(lastImproved.atUtc)) / 3600_000
    : null;
  const providerStats = {};
  for (const e of events) {
    const p = e.provider || "unknown";
    if (!providerStats[p]) providerStats[p] = { attempts: 0, published: 0, failed: 0, licenseRejected: 0 };
    if (e.kind === "photo_improved" || e.kind === "photo_awaiting_verification") {
      providerStats[p].attempts += 1;
      if (e.kind === "photo_improved") providerStats[p].published += 1;
    }
    if (e.kind === "photo_search_failed") {
      providerStats[p].attempts += 1;
      providerStats[p].failed += 1;
    }
    if (e.kind === "photo_license_rejected") providerStats[p].licenseRejected += 1;
  }
  for (const s of Object.values(providerStats)) {
    s.successRate = s.attempts ? Math.round((1000 * s.published) / s.attempts) / 10 : 0;
  }
  const failReasons = {};
  for (const e of failed) {
    failReasons[e.reason || "unknown"] = (failReasons[e.reason || "unknown"] || 0) + 1;
  }
  const remaining = Object.values(doc.assignments || {}).filter(
    (a) =>
      a.acquisitionEligible !== false &&
      (a.status === "missing" || a.status === "generic_stock" || a.status === "awaiting_verification"),
  ).length;
  const acquisitionSummary = summarizePhotographyAcquisition(events, now);
  const perHour = acquisitionSummary.burst.rollingHour;
  const perDay = acquisitionSummary.newlyAcquired.perDay;
  const sustained = acquisitionSummary.sustained.perHour;
  const currentlyRevoked = Object.values(doc.assignments || {}).filter(
    (a) => a.quality === "revoked_unrepresentative_or_non_image" && !a.retainedHistorically,
  ).length;
  const currentlyReclassifiedGeneric = Object.values(doc.assignments || {}).filter(
    (a) =>
      !a.retainedHistorically &&
      (a.status === "generic_stock" || a.genericStock === true) &&
      a.quality === "generic_stock",
  ).length;
  const eta = (pct) => {
    const need = Math.ceil((pct / 100) * coverage.totals.requiringPhotography) - coverage.totals.authenticPhotographs;
    if (need <= 0) return { hours: 0, days: 0 };
    if (sustained <= 0) return { hours: null, days: null, reason: "no_sustained_acquisition" };
    const hours = need / sustained;
    return { hours: Math.round(hours * 10) / 10, days: Math.round((hours / 24) * 10) / 10 };
  };
  const stall =
    remaining > 0 &&
    (hoursSinceLast == null || hoursSinceLast >= 1.5) &&
    Object.values(photographyProviderStatus()).some((p) => p.active && p.remainingThisHour > 0);
  const stallInvestigation = stall
    ? {
        stalled: true,
        hoursSinceLastImprovement: hoursSinceLast,
        remainingInventory: remaining,
        likelyCauses: [
          remainingProviderBudget("unsplash") <= 0 ? "unsplash_demo_quota_exhausted" : null,
          failed.slice(-8).map((e) => e.reason),
        ]
          .flat()
          .filter(Boolean),
        nextAction: "Continue multi-source acquisition with reformulated queries; Unsplash resumes when hourly quota returns.",
      }
    : { stalled: false, hoursSinceLastImprovement: hoursSinceLast };

  const report = {
    schema: "luxora_photography_operations_v1",
    atUtc: new Date().toISOString(),
    coverage: coverage.totals,
    destinationHeroCoverage: coverage.destinationHeroCoverage,
    venueCoverage: coverage.venueCoverage,
    customerVisibleCoverage: coverage.customerVisibleCoverage,
    expansionCityCoverage: coverage.expansionCityCoverage,
    byCity: coverage.byCity,
    byType: coverage.byType,
    acquisition: {
      perHour,
      perDay,
      newlyAcquired: acquisitionSummary.newlyAcquired,
      revoked: {
        ...acquisitionSummary.revoked,
        currentlyAssigned: currentlyRevoked,
      },
      reclassified: {
        ...acquisitionSummary.reclassified,
        currentlyGenericStock: currentlyReclassifiedGeneric,
      },
      burst: acquisitionSummary.burst,
      sustained: acquisitionSummary.sustained,
      uniqueEntitiesAttempted: new Set(
        events.filter((e) => e.entityKey).map((e) => e.entityKey),
      ).size,
      lastImprovedAtUtc: lastImproved?.atUtc || acquisitionSummary.lastImprovedAtUtc || null,
      note: "Newly acquired photographs are photo_improved events. Authentic coverage can fall when assignments are revoked or reused stock is reclassified as generic. Reused stock is not authentic.",
    },
    providers: photographyProviderStatus(),
    providerSuccess: providerStats,
    failedSearches: {
      total: failed.length,
      reasons: failReasons,
      recent: failed.slice(-12),
    },
    licensingRejections: {
      total: rejected.length,
      recent: rejected.slice(-12),
    },
    publication: {
      manifestAssignments: Object.keys(loadPhotoManifest().assignments || {}).length,
      photoMetadataN: Object.keys(loadPhotoManifest().photos || {}).length,
      contentVersion: loadPhotoManifest().contentVersion || 0,
    },
    remainingInventory: remaining,
    estimatedCompletion: {
      pct25: eta(25),
      pct50: eta(50),
      pct75: eta(75),
      pct90: eta(90),
    },
    stallInvestigation,
  };
  writeJson(operationsPath(), report);
  return report;
}

export function photographyCenterPayload() {
  const doc = loadPhotographyRegistry();
  const coverage = coverageReport(doc);
  const operations = photographyOperationsReport();
  const awaiting = Object.values(doc.assignments || {})
    .filter((a) =>
      ["awaiting_verification", "awaiting_permission", "missing", "generic_stock"].includes(a.status),
    )
    .slice(0, 80);
  return {
    schema: "luxora_photography_center_v1",
    atUtc: new Date().toISOString(),
    coverage,
    operations,
    awaiting,
    recentImprovements: coverage.recentImprovements,
    unsplashConfigured: unsplashConfigured(),
    providers: photographyProviderStatus(),
    manifestContentVersion: loadPhotoManifest()?.contentVersion || 0,
  };
}

export function createPhotographyScheduler({ intervalMs = 4 * 60 * 1000 } = {}) {
  const state = {
    running: false,
    inFlight: false,
    lastPassAtUtc: null,
    lastError: null,
    passes: 0,
  };
  let timer = null;

  async function runOnce() {
    if (state.inFlight) return { ok: false, reason: "in_flight" };
    state.inFlight = true;
    try {
      const result = await runPhotographyPass({});
      state.lastPassAtUtc = result.atUtc;
      state.passes += 1;
      state.lastError = null;
      return result;
    } catch (e) {
      state.lastError = e instanceof Error ? e.message : String(e);
      return { ok: false, reason: state.lastError };
    } finally {
      state.inFlight = false;
    }
  }

  function schedule() {
    state.running = true;
    setTimeout(() => {
      runOnce().catch(() => {});
    }, 18_000);
    if (timer) clearInterval(timer);
    timer = setInterval(() => {
      runOnce().catch(() => {});
    }, intervalMs);
    if (typeof timer.unref === "function") timer.unref();
  }

  function stop() {
    state.running = false;
    if (timer) clearInterval(timer);
    timer = null;
  }

  return {
    schedule,
    stop,
    runOnce,
    get state() {
      return { ...state };
    },
  };
}

export { unsplashConfigured };
