/**
 * Durable Luxora destination registry — authoritative SoT for enrollment,
 * research eligibility, publication channels, and mobile manifests.
 *
 * Seeded once from LEGACY_SEED_DESTINATIONS; thereafter mutated only via
 * admin APIs / Intelligence Center. Never require Flutter code changes
 * to enroll a new destination.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const LUXORA_INTELLIGENCE_AUTH =
  "Founder 2026-12-14 — Luxora Autonomous Travel Intelligence";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "../../../..");
const ROOT = path.join(REPO, ".local-luxora-server", "intelligence");
const REGISTRY_PATH = path.join(ROOT, "destination_registry.json");
const AUDIT_PATH = path.join(ROOT, "destination_admin_audit.jsonl");

export const PUBLICATION_STATUSES = Object.freeze([
  "draft",
  "research_only",
  "published_preview",
  "published_production",
  "suspended",
]);

export const ACCESS_TIERS = Object.freeze(["free", "premium"]);

const DEFAULT_CATEGORIES = [
  "accommodations",
  "dining",
  "attractions",
  "recreation",
  "entertainment",
  "shopping",
  "transportation",
  "events",
  "geographic",
  "savings",
];

/** One-time seed only — not the live allowlist after first write. */
export const LEGACY_SEED_DESTINATIONS = [
  {
    destinationId: "orlando",
    city: "Orlando",
    region: "Florida",
    country: "United States",
    geo: { hubLat: 28.5383, hubLng: -81.3792, radiusMiles: 50 },
    timezone: "America/New_York",
    currency: "USD",
    descriptions: {
      en: "Theme parks, lakes, and Central Florida getaways.",
    },
    imagery: { unsplashId: "xEaAoizNFV8" },
    researchEnabled: true,
    accessTier: "premium",
    iap: {
      iosProductId: "com.luxora.luxoraAi.city.orlando",
      androidProductId: "com.luxora.luxoraAi.city.orlando",
    },
    publicationStatus: "published_production",
    legacyBundled: true,
    qualityValidationPrimary: true,
  },
  {
    destinationId: "miami",
    city: "Miami",
    region: "Florida",
    country: "United States",
    geo: { hubLat: 25.7617, hubLng: -80.1918, radiusMiles: 45 },
    timezone: "America/New_York",
    currency: "USD",
    descriptions: { en: "Beaches, nightlife, and South Florida culture." },
    imagery: { unsplashId: "JZYQ_P94T-Q" },
    researchEnabled: true,
    accessTier: "premium",
    iap: {
      iosProductId: "com.luxora.luxoraAi.city.miami",
      androidProductId: "com.luxora.luxoraAi.city.miami",
    },
    publicationStatus: "published_production",
    legacyBundled: true,
  },
  {
    destinationId: "florida-keys",
    city: "Florida Keys",
    region: "Florida",
    country: "United States",
    geo: { hubLat: 24.65, hubLng: -81.45, radiusMiles: 80 },
    timezone: "America/New_York",
    currency: "USD",
    descriptions: { en: "Island chain from Key Largo to Key West." },
    imagery: {},
    researchEnabled: true,
    accessTier: "premium",
    iap: {
      iosProductId: "com.luxora.luxoraAi.city.florida_keys",
      androidProductId: "com.luxora.luxoraAi.city.florida_keys",
    },
    publicationStatus: "published_production",
    legacyBundled: true,
  },
  {
    destinationId: "tampa-bay",
    city: "Tampa Bay",
    region: "Florida",
    country: "United States",
    geo: { hubLat: 27.8506, hubLng: -82.5422, radiusMiles: 45 },
    timezone: "America/New_York",
    currency: "USD",
    descriptions: { en: "Tampa, St. Petersburg, and Clearwater." },
    imagery: { unsplashId: "7zLvXcOcu74" },
    researchEnabled: true,
    accessTier: "premium",
    iap: {
      iosProductId: "com.luxora.luxoraAi.city.tampa_bay",
      androidProductId: "com.luxora.luxoraAi.city.tampa_bay",
    },
    publicationStatus: "published_production",
    legacyBundled: true,
  },
  {
    destinationId: "st-augustine",
    city: "St. Augustine",
    region: "Florida",
    country: "United States",
    geo: { hubLat: 29.8946, hubLng: -81.3145, radiusMiles: 35 },
    timezone: "America/New_York",
    currency: "USD",
    descriptions: { en: "Historic coast and Northeast Florida." },
    imagery: { unsplashId: "r0vmse5Apt4" },
    researchEnabled: true,
    accessTier: "premium",
    iap: {
      iosProductId: "com.luxora.luxoraAi.city.st_augustine",
      androidProductId: "com.luxora.luxoraAi.city.st_augustine",
    },
    publicationStatus: "published_production",
    legacyBundled: true,
  },
  {
    destinationId: "naples",
    city: "Naples",
    region: "Florida",
    country: "United States",
    geo: { hubLat: 26.142, hubLng: -81.7948, radiusMiles: 40 },
    timezone: "America/New_York",
    currency: "USD",
    descriptions: { en: "Gulf Coast luxury and nature." },
    imagery: { unsplashId: "sLUwiXCRHJU" },
    researchEnabled: true,
    accessTier: "premium",
    iap: {
      iosProductId: "com.luxora.luxoraAi.city.naples",
      androidProductId: "com.luxora.luxoraAi.city.naples",
    },
    publicationStatus: "published_production",
    legacyBundled: true,
  },
  {
    destinationId: "destin-30a",
    city: "Destin & 30A",
    region: "Florida",
    country: "United States",
    geo: { hubLat: 30.3935, hubLng: -86.4958, radiusMiles: 40 },
    timezone: "America/Chicago",
    currency: "USD",
    descriptions: { en: "Emerald Coast beaches and 30A towns." },
    imagery: { unsplashId: "Pg7ZPx-cvHc" },
    researchEnabled: true,
    accessTier: "premium",
    iap: {
      iosProductId: "com.luxora.luxoraAi.city.destin_30a",
      androidProductId: "com.luxora.luxoraAi.city.destin_30a",
    },
    publicationStatus: "published_production",
    legacyBundled: true,
  },
  {
    destinationId: "vegas",
    city: "Las Vegas",
    region: "Nevada",
    country: "United States",
    geo: { hubLat: 36.1699, hubLng: -115.1398, radiusMiles: 35 },
    timezone: "America/Los_Angeles",
    currency: "USD",
    descriptions: { en: "Strip entertainment and desert escapes." },
    imagery: {},
    researchEnabled: true,
    accessTier: "premium",
    iap: {
      iosProductId: "com.luxora.luxoraAi.city.vegas",
      androidProductId: "com.luxora.luxoraAi.city.vegas",
    },
    publicationStatus: "published_production",
    legacyBundled: true,
  },
  {
    destinationId: "nyc",
    city: "New York City",
    region: "New York",
    country: "United States",
    geo: { hubLat: 40.7128, hubLng: -74.006, radiusMiles: 30 },
    timezone: "America/New_York",
    currency: "USD",
    descriptions: { en: "Boroughs, Broadway, and metro culture." },
    imagery: {},
    researchEnabled: true,
    accessTier: "premium",
    iap: {
      iosProductId: "com.luxora.luxoraAi.city.nyc",
      androidProductId: "com.luxora.luxoraAi.city.nyc",
    },
    publicationStatus: "published_production",
    legacyBundled: true,
  },
  {
    destinationId: "nashville",
    city: "Nashville",
    region: "Tennessee",
    country: "United States",
    geo: { hubLat: 36.1627, hubLng: -86.7816, radiusMiles: 35 },
    timezone: "America/Chicago",
    currency: "USD",
    descriptions: { en: "Music City — enrolled pending full publication." },
    imagery: {},
    researchEnabled: false,
    accessTier: "premium",
    iap: {},
    publicationStatus: "draft",
    legacyBundled: false,
  },
  {
    destinationId: "paris",
    city: "Paris",
    region: "Île-de-France",
    country: "France",
    geo: { hubLat: 48.8566, hubLng: 2.3522, radiusMiles: 25 },
    timezone: "Europe/Paris",
    currency: "EUR",
    descriptions: { en: "Paris — pack present, not customer-published." },
    imagery: {},
    researchEnabled: false,
    accessTier: "premium",
    iap: {},
    publicationStatus: "draft",
    legacyBundled: true,
  },
];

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

function appendAudit(row) {
  ensureDir(path.dirname(AUDIT_PATH));
  fs.appendFileSync(AUDIT_PATH, JSON.stringify(row) + "\n");
}

export function slugifyDestinationId(city, region) {
  const raw = [city, region]
    .filter(Boolean)
    .join("-")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return raw || `destination-${Date.now()}`;
}

function normalizeRecord(input, { existing = null } = {}) {
  const now = new Date().toISOString();
  const destinationId = String(
    input.destinationId || existing?.destinationId || "",
  )
    .trim()
    .toLowerCase();
  if (!destinationId) throw new Error("destinationId_required");

  const city = String(input.city || existing?.city || "").trim();
  if (!city) throw new Error("city_required");

  const region = String(input.region || existing?.region || "").trim();
  const country = String(
    input.country || existing?.country || "United States",
  ).trim();

  const geoIn = input.geo || existing?.geo || {};
  const hubLat = Number(geoIn.hubLat);
  const hubLng = Number(geoIn.hubLng);
  if (!Number.isFinite(hubLat) || !Number.isFinite(hubLng)) {
    throw new Error("geo_hub_required");
  }

  let publicationStatus =
    input.publicationStatus ??
    existing?.publicationStatus ??
    "research_only";
  if (!PUBLICATION_STATUSES.includes(publicationStatus)) {
    throw new Error("invalid_publication_status");
  }

  let accessTier = input.accessTier ?? existing?.accessTier ?? "premium";
  if (!ACCESS_TIERS.includes(accessTier)) {
    throw new Error("invalid_access_tier");
  }

  const contentVersion = Number.isFinite(Number(input.contentVersion))
    ? Number(input.contentVersion)
    : (existing?.contentVersion ?? 1) + (existing ? 1 : 0);

  const readiness = input.readiness ||
    existing?.readiness || { score: 0, deficiencies: [] };

  return {
    destinationId,
    city,
    region,
    country,
    geo: {
      hubLat,
      hubLng,
      radiusMiles: Number(geoIn.radiusMiles) || existing?.geo?.radiusMiles || 40,
      ...(Array.isArray(geoIn.bbox) ? { bbox: geoIn.bbox } : {}),
    },
    timezone:
      String(input.timezone || existing?.timezone || "America/New_York").trim(),
    currency: String(input.currency || existing?.currency || "USD")
      .trim()
      .toUpperCase(),
    descriptions: {
      ...(existing?.descriptions || {}),
      ...(input.descriptions || {}),
    },
    imagery: {
      ...(existing?.imagery || {}),
      ...(input.imagery || {}),
    },
    researchEnabled:
      input.researchEnabled !== undefined
        ? Boolean(input.researchEnabled)
        : existing?.researchEnabled === true,
    readiness: {
      score: Math.max(0, Math.min(100, Number(readiness.score) || 0)),
      deficiencies: Array.isArray(readiness.deficiencies)
        ? readiness.deficiencies.map(String)
        : [],
      state: readiness.state || existing?.readiness?.state || null,
      evidenceBased: readiness.evidenceBased === true || existing?.readiness?.evidenceBased === true,
      percentageIsNotPublicationCriterion: true,
    },
    accessTier,
    iap: {
      ...(existing?.iap || {}),
      ...(input.iap || {}),
    },
    publicationStatus,
    contentVersion: existing ? contentVersion : 1,
    updatedAtUtc: now,
    suspendedAtUtc:
      publicationStatus === "suspended"
        ? input.suspendedAtUtc || existing?.suspendedAtUtc || now
        : null,
    rollbackToVersion:
      input.rollbackToVersion ?? existing?.rollbackToVersion ?? null,
    legacyBundled: Boolean(
      input.legacyBundled ?? existing?.legacyBundled ?? false,
    ),
    qualityValidationPrimary: Boolean(
      input.qualityValidationPrimary ??
        existing?.qualityValidationPrimary ??
        false,
    ),
    supportedCategories:
      input.supportedCategories ||
      existing?.supportedCategories ||
      DEFAULT_CATEGORIES,
    authorization: LUXORA_INTELLIGENCE_AUTH,
  };
}

function emptyDoc() {
  return {
    schema: "luxora_destination_registry_v1",
    authorization: LUXORA_INTELLIGENCE_AUTH,
    updatedAtUtc: new Date().toISOString(),
    destinations: [],
  };
}

export function registryPath() {
  return REGISTRY_PATH;
}

export function loadRegistryDoc({ seedIfMissing = true } = {}) {
  ensureDir(ROOT);
  let doc = readJson(REGISTRY_PATH, null);
  if (!doc || !Array.isArray(doc.destinations)) {
    if (!seedIfMissing) return emptyDoc();
    doc = emptyDoc();
    doc.destinations = LEGACY_SEED_DESTINATIONS.map((s) =>
      normalizeRecord(s),
    );
    doc.updatedAtUtc = new Date().toISOString();
    writeJson(REGISTRY_PATH, doc);
    appendAudit({
      atUtc: doc.updatedAtUtc,
      action: "seed_legacy",
      count: doc.destinations.length,
    });
  }
  return doc;
}

export function saveRegistryDoc(doc, audit) {
  doc.updatedAtUtc = new Date().toISOString();
  doc.schema = "luxora_destination_registry_v1";
  writeJson(REGISTRY_PATH, doc);
  if (audit) {
    appendAudit({ atUtc: doc.updatedAtUtc, ...audit });
  }
  return doc;
}

export function listDestinations() {
  return loadRegistryDoc().destinations.slice();
}

export function getDestination(destinationId) {
  const id = String(destinationId || "")
    .trim()
    .toLowerCase();
  return listDestinations().find((d) => d.destinationId === id) || null;
}

export function researchEligibleDestinationIds() {
  return listDestinations()
    .filter((d) => d.researchEnabled === true)
    .map((d) => d.destinationId);
}

export function statusesForChannel(channel) {
  const c = String(channel || "production")
    .trim()
    .toLowerCase();
  if (c === "preview") {
    return ["published_production", "published_preview"];
  }
  return ["published_production"];
}

export function manifestForChannel(channel = "production") {
  const allowed = new Set(statusesForChannel(channel));
  const doc = loadRegistryDoc();
  const destinations = doc.destinations
    .filter((d) => allowed.has(d.publicationStatus))
    .map((d) => ({
      destinationId: d.destinationId,
      city: d.city,
      region: d.region,
      country: d.country,
      geo: d.geo,
      timezone: d.timezone,
      currency: d.currency,
      descriptions: d.descriptions,
      imagery: d.imagery,
      accessTier: d.accessTier,
      iap: d.iap,
      publicationStatus: d.publicationStatus,
      contentVersion: d.contentVersion,
      updatedAtUtc: d.updatedAtUtc,
      legacyBundled: d.legacyBundled === true,
      supportedCategories: d.supportedCategories,
      hubLabel: [d.city, d.region].filter(Boolean).join(", "),
    }));
  const contentVersion = destinations.reduce(
    (m, d) => Math.max(m, Number(d.contentVersion) || 0),
    0,
  );
  return {
    schema: "luxora_destination_manifest_v1",
    channel: String(channel || "production").toLowerCase() === "preview"
      ? "preview"
      : "production",
    atUtc: new Date().toISOString(),
    contentVersion,
    destinations,
  };
}

export function packPayloadFor(destinationId) {
  const d = getDestination(destinationId);
  if (!d) return null;
  const desc =
    d.descriptions?.en ||
    Object.values(d.descriptions || {})[0] ||
    `${d.city} travel guide`;
  const stateId = String(d.region || "unspecified")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const overlayPlaces = (() => {
    try {
      const fp = path.join(ROOT, "overlays", "places_overlay_latest.json");
      if (!fs.existsSync(fp)) return [];
      const overlay = JSON.parse(fs.readFileSync(fp, "utf8"));
      return (overlay.places || []).filter(
        (p) => (p.city_pack_id || p.luxora_intelligence?.cityId) === d.destinationId,
      );
    } catch {
      return [];
    }
  })();
  const featuredRestaurants = overlayPlaces
    .filter((p) => p.category === "dining")
    .map((p) => p.external_id);
  const featuredHotels = overlayPlaces
    .filter((p) => p.category === "hotel")
    .map((p) => p.external_id);
  const featuredExperiences = overlayPlaces
    .filter((p) => p.category !== "dining" && p.category !== "hotel")
    .map((p) => p.external_id);
  return {
    cityId: d.destinationId,
    cityName: d.city,
    stateId: stateId || "unspecified",
    description: desc,
    // Prefer Unsplash id (mobile registry resolves metadata). heroUrl is optional CDN.
    heroImageUrl: d.imagery?.unsplashId || d.imagery?.heroUrl || null,
    mapCenterLat: d.geo.hubLat,
    mapCenterLng: d.geo.hubLng,
    hubLabel: [d.city, d.region].filter(Boolean).join(", "),
    supportedCategories: d.supportedCategories || DEFAULT_CATEGORIES,
    featuredExperiences,
    featuredHotels,
    featuredRestaurants,
    featuredTicketDeals: [],
    featuredHotelIntel: [],
    districts: [
      {
        districtId: `${d.destinationId}-hub`,
        cityId: d.destinationId,
        districtName: `${d.city} Hub`,
        districtType: "hub",
      },
    ],
    experiences: [],
    feedItemPlaceIds: {},
    gemPlaceIds: {},
    itineraryMomentPlaceIds: {},
    defaultRadiusMiles: d.geo.radiusMiles || 40,
    maxRadiusMiles: Math.max(80, (d.geo.radiusMiles || 40) * 2),
    accessTier: d.accessTier,
    publicationStatus: d.publicationStatus,
    contentVersion: d.contentVersion,
    timezone: d.timezone,
    currency: d.currency,
  };
}

/**
 * Free Nominatim lookup — no paid infra. Best-effort; callers may supply coords.
 */
export async function geocodeCity({ city, region, country }) {
  const q = [city, region, country].filter(Boolean).join(", ");
  const url =
    "https://nominatim.openstreetmap.org/search?" +
    new URLSearchParams({
      q,
      format: "json",
      limit: "1",
    }).toString();
  const res = await fetch(url, {
    headers: {
      "User-Agent": "LuxoraHouseDestinationRegistry/1.0 (founder-admin)",
      Accept: "application/json",
    },
  });
  if (!res.ok) throw new Error(`geocode_http_${res.status}`);
  const rows = await res.json();
  if (!Array.isArray(rows) || !rows[0]) throw new Error("geocode_not_found");
  return {
    hubLat: Number(rows[0].lat),
    hubLng: Number(rows[0].lon),
    displayName: rows[0].display_name,
  };
}

export function enrollDestination(body, { actor = "admin" } = {}) {
  const doc = loadRegistryDoc();
  let destinationId = String(body.destinationId || "")
    .trim()
    .toLowerCase();
  if (!destinationId) {
    destinationId = slugifyDestinationId(body.city, body.region);
  }
  if (doc.destinations.some((d) => d.destinationId === destinationId)) {
    const err = new Error("destination_exists");
    err.code = "destination_exists";
    throw err;
  }
  const record = normalizeRecord({
    ...body,
    destinationId,
    publicationStatus: body.publicationStatus || "research_only",
    researchEnabled:
      body.researchEnabled !== undefined ? body.researchEnabled : true,
    accessTier: body.accessTier || "premium",
    legacyBundled: false,
  });
  doc.destinations.push(record);
  saveRegistryDoc(doc, {
    action: "enroll",
    destinationId,
    actor,
    researchEnabled: record.researchEnabled,
  });
  return record;
}

export function patchDestination(destinationId, patch, { actor = "admin" } = {}) {
  const doc = loadRegistryDoc();
  const idx = doc.destinations.findIndex(
    (d) => d.destinationId === String(destinationId).toLowerCase(),
  );
  if (idx < 0) {
    const err = new Error("not_found");
    err.code = "not_found";
    throw err;
  }
  const next = normalizeRecord(patch, { existing: doc.destinations[idx] });
  // normalizeRecord always bumps version when existing — keep intentional
  doc.destinations[idx] = next;
  saveRegistryDoc(doc, {
    action: "patch",
    destinationId: next.destinationId,
    actor,
    fields: Object.keys(patch || {}),
  });
  return next;
}

export function publishDestination(
  destinationId,
  { channel = "preview", actor = "admin" } = {},
) {
  const ch = String(channel).toLowerCase();
  const status =
    ch === "production" ? "published_production" : "published_preview";
  return patchDestination(
    destinationId,
    { publicationStatus: status },
    { actor },
  );
}

export function suspendDestination(destinationId, { actor = "admin" } = {}) {
  return patchDestination(
    destinationId,
    {
      publicationStatus: "suspended",
      suspendedAtUtc: new Date().toISOString(),
    },
    { actor },
  );
}

export function republishDestination(
  destinationId,
  { channel = "preview", actor = "admin" } = {},
) {
  return publishDestination(destinationId, { channel, actor });
}

export function syncReadinessFromKnowledge(destinationId, readiness) {
  if (!getDestination(destinationId)) return null;
  return patchDestination(
    destinationId,
    { readiness },
    { actor: "research_worker" },
  );
}

export function adminListPayload() {
  const doc = loadRegistryDoc();
  return {
    schema: "luxora_destination_registry_v1",
    atUtc: new Date().toISOString(),
    updatedAtUtc: doc.updatedAtUtc,
    count: doc.destinations.length,
    researchEligibleCount: doc.destinations.filter((d) => d.researchEnabled)
      .length,
    destinations: doc.destinations,
  };
}
