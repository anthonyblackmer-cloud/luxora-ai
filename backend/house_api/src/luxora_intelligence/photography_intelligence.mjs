/**
 * Autonomous photography discovery / verification / remote publication.
 * Destination-neutral — no city-hardcoded workflows.
 *
 * License policy: Unsplash API metadata only (hotlink + attribution).
 * Merchant-provided photos stay awaiting_permission until founder approves.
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
import { loadRegistryDoc } from "./destination_registry_store.mjs";
import { loadPlacesOverlay } from "./knowledge_bridge.mjs";
import { intelligenceRoot } from "./knowledge_store.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "../../../..");
const DEFAULT_GENERIC_IDS = new Set([
  "7zLvXcOcu74", // Lake Eola fallback used as generic default
]);

const SCHEMA = "luxora_photography_registry_v1";
const MANIFEST_SCHEMA = "luxora_photo_manifest_v1";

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
  };
}

export function loadPhotographyRegistry() {
  return readJson(registryPath(), emptyRegistry());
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

function resolveUnsplashAccessKey() {
  const env = process.env.UNSPLASH_ACCESS_KEY?.trim();
  if (env) return env;
  const runtime = path.join(REPO, ".local-luxora-server", "runtime-env.json");
  const runtimeJson = readJson(runtime, {});
  const fromRuntime = String(
    runtimeJson.UNSPLASH_ACCESS_KEY || runtimeJson.unsplashAccessKey || "",
  ).trim();
  if (fromRuntime) return fromRuntime;
  const local = readJson(path.join(REPO, "config", "unsplash.local.json"), {});
  return String(local.UNSPLASH_ACCESS_KEY || local.accessKey || "").trim();
}

async function unsplashGet(pathname, params = {}) {
  const key = resolveUnsplashAccessKey();
  if (!key) return { ok: false, reason: "unsplash_key_missing" };
  const url = new URL(`https://api.unsplash.com${pathname}`);
  for (const [k, v] of Object.entries(params)) {
    if (v != null && v !== "") url.searchParams.set(k, String(v));
  }
  const res = await fetch(url, {
    headers: {
      Authorization: `Client-ID ${key}`,
      "Accept-Version": "v1",
    },
  });
  if (!res.ok) {
    return { ok: false, reason: `http_${res.status}` };
  }
  return { ok: true, json: await res.json() };
}

function photoFromApi(json) {
  const urls = json.urls || {};
  const links = json.links || {};
  const user = json.user || {};
  const userLinks = user.links || {};
  const hotlink = urls.regular || urls.full || urls.small;
  if (!hotlink || !links.download_location) return null;
  return {
    id: json.id,
    hotlinkUrl: hotlink,
    thumbUrl: urls.thumb || urls.small || hotlink,
    photographerName: user.name || "Photographer",
    photographerProfileUrl: userLinks.html || "https://unsplash.com",
    unsplashPhotoPageUrl: links.html || `https://unsplash.com/photos/${json.id}`,
    downloadLocation: links.download_location,
    license: "unsplash_api",
    commercialUse: true,
    attributionRequired: true,
    width: json.width || null,
    height: json.height || null,
    description: json.description || json.alt_description || null,
    verifiedAtUtc: new Date().toISOString(),
    sourceReliability: "unsplash_api",
  };
}

function entityKey(type, id) {
  return `${type}:${id}`;
}

function inventoryEntities() {
  /** @type {Array<{key:string, entityType:string, entityId:string, cityId:string|null, title:string, category:string|null, unsplashId:string|null}>} */
  const out = [];
  const seen = new Set();

  function add(row) {
    if (!row?.entityId || seen.has(row.key)) return;
    seen.add(row.key);
    out.push(row);
  }

  // Destinations (heroes)
  const registryDoc = loadRegistryDoc();
  for (const d of registryDoc.destinations || []) {
    add({
      key: entityKey("destination", d.destinationId),
      entityType: "destination",
      entityId: d.destinationId,
      cityId: d.destinationId,
      title: d.city || d.destinationId,
      category: "destination_hero",
      unsplashId: d.imagery?.unsplashId || null,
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
        title: d?.cityName || cityId,
        category: "destination_hero",
        unsplashId: null,
      });
    }
  }

  // Catalog places
  const catalog = loadCatalogTitles();
  for (const row of catalog.byNorm.values()) {
    if (!row.id) continue;
    add({
      key: entityKey("place", row.id),
      entityType: "place",
      entityId: row.id,
      cityId: guessCityFromLocation(row.location),
      title: row.title,
      category: row.category || "attraction",
      unsplashId: row.unsplash || null,
    });
  }

  // Overlay places
  const overlay = loadPlacesOverlay();
  for (const p of overlay?.places || []) {
    const id = p.id || p.place_id;
    if (!id) continue;
    add({
      key: entityKey("place", id),
      entityType: "place",
      entityId: id,
      cityId: p.city_id || p.cityId || null,
      title: p.title || p.name || id,
      category: p.category || "discovery",
      unsplashId: p.unsplash_photo_id || p.unsplashPhotoId || null,
    });
  }

  // Ticket deals (merchant listings / savings)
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
        });
      }
    }
  }

  return out;
}

function guessCityFromLocation(location) {
  const s = String(location || "").toLowerCase();
  if (!s) return null;
  const map = [
    ["orlando", "orlando"],
    ["miami", "miami"],
    ["tampa", "tampa-bay"],
    ["key west", "florida-keys"],
    ["keys", "florida-keys"],
    ["st. augustine", "st-augustine"],
    ["saint augustine", "st-augustine"],
    ["naples", "naples"],
    ["destin", "destin-30a"],
    ["30a", "destin-30a"],
    ["vegas", "vegas"],
    ["las vegas", "vegas"],
    ["new york", "nyc"],
    ["manhattan", "nyc"],
    ["frankenmuth", "frankenmuth"],
    ["wisconsin dells", "wisconsin-dells"],
    ["charleston", "charleston"],
  ];
  for (const [needle, id] of map) {
    if (s.includes(needle)) return id;
  }
  return null;
}

function classifyAssignment(entity, usageCounts) {
  const id = entity.unsplashId;
  if (!id) {
    return {
      status: "missing",
      genericStock: false,
      quality: "missing",
    };
  }
  if (DEFAULT_GENERIC_IDS.has(id) || (usageCounts.get(id) || 0) >= 8) {
    return {
      status: "generic_stock",
      genericStock: true,
      quality: "generic_stock",
    };
  }
  return {
    status: "catalog_bundled",
    genericStock: false,
    quality: "bundled_or_verified",
  };
}

/**
 * Rebuild assignment inventory from catalogs/overlay/deals/destinations.
 * Preserves founder overrides and verified remote assignments.
 */
export function rebuildPhotographyInventory() {
  const prev = loadPhotographyRegistry();
  const entities = inventoryEntities();
  const usageCounts = new Map();
  for (const e of entities) {
    if (!e.unsplashId) continue;
    usageCounts.set(e.unsplashId, (usageCounts.get(e.unsplashId) || 0) + 1);
  }

  const assignments = { ...prev.assignments };
  for (const e of entities) {
    const override = prev.founderOverrides?.[e.key];
    const existing = assignments[e.key];
    const classified = classifyAssignment(e, usageCounts);

    if (override?.action === "reject") {
      assignments[e.key] = {
        ...e,
        unsplashId: null,
        status: "founder_rejected",
        previousUnsplashId: e.unsplashId,
        genericStock: false,
        quality: "rejected",
        awaitingPermission: false,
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
        updatedAtUtc: new Date().toISOString(),
      };
      continue;
    }

    // Keep improved/verified remote assignment if still better than generic/missing
    if (
      existing &&
      ["verified_published", "improved", "awaiting_verification", "awaiting_permission"].includes(
        existing.status,
      ) &&
      existing.unsplashId &&
      (classified.status === "missing" || classified.status === "generic_stock")
    ) {
      assignments[e.key] = {
        ...existing,
        title: e.title,
        cityId: e.cityId || existing.cityId,
        category: e.category,
        updatedAtUtc: new Date().toISOString(),
      };
      continue;
    }

    if (
      existing?.status === "verified_published" ||
      existing?.status === "improved"
    ) {
      assignments[e.key] = {
        ...existing,
        title: e.title,
        cityId: e.cityId || existing.cityId,
        category: e.category,
        updatedAtUtc: new Date().toISOString(),
      };
      continue;
    }

    assignments[e.key] = {
      ...e,
      status: classified.status,
      previousUnsplashId: existing?.previousUnsplashId || null,
      genericStock: classified.genericStock,
      quality: classified.quality,
      awaitingPermission: existing?.awaitingPermission === true,
      updatedAtUtc: new Date().toISOString(),
    };
  }

  const next = {
    ...prev,
    assignments,
    photos: prev.photos || {},
    recentImprovements: prev.recentImprovements || [],
    founderOverrides: prev.founderOverrides || {},
  };
  saveRegistry(next);
  publishPhotoManifest(next);
  return coverageReport(next);
}

export function coverageReport(doc = loadPhotographyRegistry()) {
  const byCity = {};
  const rows = Object.values(doc.assignments || {});
  let requiring = 0;
  let authentic = 0;
  let generic = 0;
  let missing = 0;
  let awaiting = 0;
  let improved = 0;

  for (const a of rows) {
    requiring += 1;
    const city = a.cityId || "unknown";
    if (!byCity[city]) {
      byCity[city] = {
        cityId: city,
        requiring: 0,
        authentic: 0,
        genericStock: 0,
        missing: 0,
        awaiting: 0,
        coveragePct: 0,
      };
    }
    byCity[city].requiring += 1;

    if (
      a.status === "missing" ||
      a.status === "founder_rejected" ||
      !a.unsplashId
    ) {
      missing += 1;
      byCity[city].missing += 1;
    } else if (
      a.status === "generic_stock" ||
      a.genericStock === true
    ) {
      generic += 1;
      byCity[city].genericStock += 1;
    } else if (
      a.status === "awaiting_verification" ||
      a.status === "awaiting_permission"
    ) {
      awaiting += 1;
      byCity[city].awaiting += 1;
    } else {
      authentic += 1;
      byCity[city].authentic += 1;
    }
    if (a.status === "improved" || a.status === "verified_published") {
      improved += 1;
    }
  }

  for (const c of Object.values(byCity)) {
    c.coveragePct =
      c.requiring === 0
        ? 0
        : Math.round((1000 * c.authentic) / c.requiring) / 10;
  }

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
      coveragePct:
        requiring === 0 ? 0 : Math.round((1000 * authentic) / requiring) / 10,
      photoMetadataN: Object.keys(doc.photos || {}).length,
      contentVersion: doc.contentVersion || 0,
    },
    byCity: Object.values(byCity).sort((a, b) =>
      String(a.cityId).localeCompare(String(b.cityId)),
    ),
    recentImprovements: (doc.recentImprovements || []).slice(0, 40),
  };
}

export function publishPhotoManifest(doc = loadPhotographyRegistry()) {
  const photos = {};
  for (const [id, meta] of Object.entries(doc.photos || {})) {
    if (!meta?.hotlinkUrl || !meta?.downloadLocation) continue;
    photos[id] = {
      id,
      hotlinkUrl: meta.hotlinkUrl,
      thumbUrl: meta.thumbUrl || meta.hotlinkUrl,
      photographerName: meta.photographerName,
      photographerProfileUrl: meta.photographerProfileUrl,
      unsplashPhotoPageUrl: meta.unsplashPhotoPageUrl,
      downloadLocation: meta.downloadLocation,
      license: meta.license || "unsplash_api",
    };
  }

  // Ensure assignment IDs present in photos map when we have metadata
  const assignments = {};
  for (const [key, a] of Object.entries(doc.assignments || {})) {
    if (!a.unsplashId) continue;
    if (
      ![
        "verified_published",
        "improved",
        "founder_forced",
        "restored",
        "catalog_bundled",
      ].includes(a.status) &&
      a.status !== "catalog_bundled"
    ) {
      // Still publish catalog_bundled ids only if metadata known — mobile has bundled fallback
      if (!photos[a.unsplashId] && a.status === "catalog_bundled") continue;
    }
    if (
      ["awaiting_verification", "awaiting_permission", "missing", "founder_rejected"].includes(
        a.status,
      )
    ) {
      continue;
    }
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
  // Also mirror under ticket-deals-style public path cache for house file serve
  writeJson(
    path.join(REPO, ".local-luxora-server", "photo-manifest", "manifest.json"),
    manifest,
  );
  return manifest;
}

export function loadPhotoManifest() {
  return (
    readJson(manifestPath(), null) ||
    readJson(
      path.join(REPO, ".local-luxora-server", "photo-manifest", "manifest.json"),
      {
        schema: MANIFEST_SCHEMA,
        contentVersion: 0,
        photos: {},
        assignments: {},
      },
    )
  );
}

function relevanceScore(photo, entity) {
  const blob = `${photo.description || ""} ${entity.title || ""}`.toLowerCase();
  const tokens = String(entity.title || "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 3);
  let hits = 0;
  for (const t of tokens) {
    if (blob.includes(t)) hits += 1;
  }
  const city = String(entity.cityId || "").replace(/-/g, " ");
  if (city && blob.includes(city)) hits += 2;
  return hits;
}

/**
 * Search Unsplash for a better photo for one entity. Does not publish
 * low-confidence results — marks awaiting_verification instead.
 */
export async function discoverPhotoForEntity(entity, { publishMinScore = 2 } = {}) {
  const query = [entity.title, entity.cityId?.replace(/-/g, " "), entity.category]
    .filter(Boolean)
    .join(" ")
    .slice(0, 120);
  const searched = await unsplashGet("/search/photos", {
    query,
    per_page: 5,
    orientation: "landscape",
  });
  if (!searched.ok) {
    return { ok: false, reason: searched.reason, entityKey: entity.key };
  }
  const results = searched.json?.results || [];
  if (!results.length) {
    return { ok: false, reason: "no_results", entityKey: entity.key };
  }

  const doc = loadPhotographyRegistry();
  let best = null;
  let bestScore = -1;
  for (const raw of results) {
    const photo = photoFromApi(raw);
    if (!photo) continue;
    const score = relevanceScore(photo, entity);
    if (score > bestScore) {
      best = photo;
      bestScore = score;
    }
  }
  if (!best) {
    return { ok: false, reason: "no_parseable", entityKey: entity.key };
  }

  doc.photos[best.id] = best;
  const prevId = entity.unsplashId || doc.assignments[entity.key]?.unsplashId;
  const publish = bestScore >= publishMinScore;
  const assignment = {
    ...entity,
    unsplashId: best.id,
    previousUnsplashId: prevId || null,
    status: publish ? "improved" : "awaiting_verification",
    genericStock: false,
    quality: publish ? "unsplash_search_verified" : "awaiting_human_or_corroboration",
    awaitingPermission: false,
    relevanceScore: bestScore,
    discoveryQuery: query,
    updatedAtUtc: new Date().toISOString(),
  };
  doc.assignments[entity.key] = assignment;
  if (publish) {
    doc.recentImprovements = [
      {
        atUtc: new Date().toISOString(),
        entityKey: entity.key,
        title: entity.title,
        cityId: entity.cityId,
        from: prevId || null,
        to: best.id,
        score: bestScore,
      },
      ...(doc.recentImprovements || []),
    ].slice(0, 100);
  }
  saveRegistry(doc);
  publishPhotoManifest(doc);
  appendEvent({
    kind: publish ? "photo_improved" : "photo_awaiting_verification",
    entityKey: entity.key,
    unsplashId: best.id,
    score: bestScore,
  });
  return { ok: true, published: publish, assignment, photo: best };
}

/**
 * Continuous photography pass for a city (or all eligible).
 * Resource-aware: limited discoveries per cycle.
 */
export async function runPhotographyPass({
  cityId = null,
  discoveryLimit = 4,
} = {}) {
  const reportBefore = rebuildPhotographyInventory();
  const doc = loadPhotographyRegistry();
  const targets = Object.values(doc.assignments || {})
    .filter((a) => {
      if (cityId && a.cityId !== cityId) return false;
      return (
        a.status === "missing" ||
        a.status === "generic_stock" ||
        a.status === "awaiting_verification"
      );
    })
    .sort((a, b) => {
      const rank = (s) =>
        s === "missing" ? 0 : s === "generic_stock" ? 1 : 2;
      return rank(a.status) - rank(b.status);
    })
    .slice(0, discoveryLimit);

  const results = [];
  for (const entity of targets) {
    // Do not auto-replace accurate catalog photos — only missing/generic/awaiting
    if (entity.status === "catalog_bundled" || entity.status === "improved") {
      continue;
    }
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

  const reportAfter = coverageReport();
  return {
    schema: "luxora_photography_pass_v1",
    atUtc: new Date().toISOString(),
    cityId,
    discoveryAttempted: targets.length,
    results,
    coverageBefore: reportBefore.totals,
    coverageAfter: reportAfter.totals,
    unsplashConfigured: Boolean(resolveUnsplashAccessKey()),
  };
}

export function founderPhotoAction({
  entityKey,
  action,
  unsplashId = null,
} = {}) {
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

/**
 * Merchant Relations: attach photography request intent to a draft prep payload.
 */
export function photographyRequestForMerchant({
  merchantName,
  cityId,
  entityKey = null,
} = {}) {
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

export function photographyCenterPayload() {
  const doc = loadPhotographyRegistry();
  const coverage = coverageReport(doc);
  const awaiting = Object.values(doc.assignments || {})
    .filter((a) =>
      ["awaiting_verification", "awaiting_permission", "missing", "generic_stock"].includes(
        a.status,
      ),
    )
    .slice(0, 80);
  return {
    schema: "luxora_photography_center_v1",
    atUtc: new Date().toISOString(),
    coverage,
    awaiting,
    recentImprovements: coverage.recentImprovements,
    unsplashConfigured: Boolean(resolveUnsplashAccessKey()),
    manifestContentVersion: loadPhotoManifest()?.contentVersion || 0,
  };
}
