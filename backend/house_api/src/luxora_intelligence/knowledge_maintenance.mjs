/**
 * Destination-neutral autonomous knowledge maintenance.
 *
 * Extends the accepted dining-quality overlay. It is not a second research
 * system. Closed, relocated, rebranded, out-of-area, stale-invalid, and
 * category-mismatched entities stay historically retained and are excluded
 * from customer recommendations, concierge, itinerary, and overlay publication.
 *
 * Never fabricates closures, hours, cuisine, or operating status. Unknown
 * stays unknown until evidence exists.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  diningVenueFacts,
  isClosedOrStaleDiningName,
  normalizeDiningTitle,
  DINING_VENUE_FACTS,
  mealMatchesPlace,
  cuisineMatchesPlace,
} from "./dining_venue_facts.mjs";
import { destinationById, researchEligibleCityIds } from "./destination_registry.mjs";
import {
  coordinatesBelongToDestination,
  textConflictsWithDestination,
} from "./destination_identity.mjs";
import {
  cityDir,
  intelligenceRoot,
  listExperiences,
  upsertExperience,
  pushDeficiency,
  pushResearchQuestion,
  writeJson,
} from "./knowledge_store.mjs";
import { isChromeCandidate } from "./candidate_quality.mjs";
import { recategorizeKnowledgeLibrary } from "./experience_category.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "../../../..");

export const OPERATING_STATUSES = Object.freeze([
  "open",
  "closed",
  "relocated",
  "rebranded",
  "unknown",
]);

export const MAINTENANCE_CATEGORIES = Object.freeze([
  "dining",
  "hotel",
  "attraction",
  "entertainment",
]);

const FRESHNESS_STALE_DAYS = 45;
const CUISINE_TARGETS = [
  "italian",
  "seafood",
  "steak",
  "mexican",
  "cuban",
  "turkish",
  "mediterranean",
  "japanese",
  "french",
  "thai",
  "indian",
  "spanish",
  "bbq",
  "american",
];

const CITY_CATALOG_FILES = {
  orlando: [
    "lib/data/curated_places_dining.dart",
    "lib/data/curated_places_attractions.dart",
    "lib/data/curated_places_major_attractions.dart",
    "lib/data/curated_places_lodging.dart",
    "lib/data/curated_places_wellness.dart",
    "lib/data/hotels_catalog.dart",
  ],
  miami: ["lib/data/miami/miami_curated_places.dart", "lib/data/miami/miami_hotels_catalog.dart"],
  naples: ["lib/data/naples/naples_curated_places.dart", "lib/data/naples/naples_hotels_catalog.dart"],
  "destin-30a": [
    "lib/data/destin_30a/destin_30a_curated_places.dart",
    "lib/data/destin_30a/destin_30a_hotels_catalog.dart",
  ],
  "florida-keys": [
    "lib/data/florida_keys/florida_keys_curated_places.dart",
    "lib/data/florida_keys/florida_keys_hotels_catalog.dart",
  ],
  "tampa-bay": [
    "lib/data/tampa_bay/tampa_bay_curated_places.dart",
    "lib/data/tampa_bay/tampa_bay_hotels_catalog.dart",
  ],
  "st-augustine": [
    "lib/data/st_augustine/st_augustine_curated_places.dart",
    "lib/data/st_augustine/st_augustine_hotels_catalog.dart",
  ],
  nyc: ["lib/data/nyc/nyc_curated_places.dart", "lib/data/nyc/nyc_hotels_catalog.dart"],
  vegas: ["lib/data/vegas/vegas_curated_places.dart", "lib/data/vegas/vegas_hotels_catalog.dart"],
};

const INVALID_STATUSES = new Set(["closed", "relocated", "rebranded"]);
const FACTS_CACHE = new Map();

function normalizeTitle(title) {
  return normalizeDiningTitle(title);
}

function maintenanceDir(cityId) {
  return path.join(cityDir(cityId), "maintenance");
}

function factsPath(cityId) {
  return path.join(maintenanceDir(cityId), "facts.json");
}

function historyPath(cityId) {
  return path.join(maintenanceDir(cityId), "history.jsonl");
}

function latestPassPath(cityId) {
  return path.join(maintenanceDir(cityId), "latest_pass.json");
}

function readJson(fp, fallback = null) {
  try {
    if (!fs.existsSync(fp)) return fallback;
    return JSON.parse(fs.readFileSync(fp, "utf8"));
  } catch {
    return fallback;
  }
}

function appendJsonl(fp, row) {
  fs.mkdirSync(path.dirname(fp), { recursive: true });
  fs.appendFileSync(fp, `${JSON.stringify(row)}\n`);
}

function dartField(block, field) {
  const match = block.match(
    new RegExp(`\\b${field}:\\s*(?:'((?:\\\\'|[^'])*)'|"((?:\\\\"|[^"])*)")`),
  );
  const raw = match?.[1] ?? match?.[2];
  if (raw == null) return "";
  return raw.replace(/\\'/g, "'").replace(/\\"/g, '"');
}

export function categoryFamily(raw) {
  const c = String(raw || "").toLowerCase();
  if (/dining|restaurant|food|cuisine|cafe|market|local_favorite|dining_market/.test(c)) {
    return "dining";
  }
  if (/hotel|lodging|accommodation|resort|stay/.test(c)) return "hotel";
  if (/nightlife|entertainment|show|theater|theatre|live/.test(c)) return "entertainment";
  if (
    /attraction|adventure|family|beach|spring|nature|museum|historic|park|wellness|romantic/.test(
      c,
    )
  ) {
    return "attraction";
  }
  return c || "unknown";
}

export function catalogFilesForDestination(cityId) {
  const id = String(cityId || "").toLowerCase();
  if (CITY_CATALOG_FILES[id]) return CITY_CATALOG_FILES[id];
  const snake = id.replace(/-/g, "_");
  return [
    `lib/data/${snake}/${snake}_curated_places.dart`,
    `lib/data/${snake}/${snake}_hotels_catalog.dart`,
    `lib/data/${id}/${id}_curated_places.dart`,
    `lib/data/${id}/${id}_hotels_catalog.dart`,
  ];
}

export function loadDestinationCatalog(cityId) {
  const places = [];
  const seen = new Set();
  for (const rel of catalogFilesForDestination(cityId)) {
    const fp = path.join(REPO, rel);
    if (!fs.existsSync(fp)) continue;
    const src = fs.readFileSync(fp, "utf8");
    for (const block of src.split(/LuxPlace\(/).slice(1)) {
      const id = dartField(block, "id");
      const title = dartField(block, "title");
      if (!title) continue;
      const key = normalizeTitle(title);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      const lat = Number(block.match(/\blatitude:\s*(-?\d+(?:\.\d+)?)/)?.[1]);
      const lng = Number(block.match(/\blongitude:\s*(-?\d+(?:\.\d+)?)/)?.[1]);
      const category = block.match(/\bcategory:\s*LuxPlaceCategory\.(\w+)/)?.[1] || "";
      places.push({
        id: id || key,
        title,
        category,
        categoryFamily: categoryFamily(category),
        location: dartField(block, "location"),
        description: dartField(block, "description"),
        lat: Number.isFinite(lat) ? lat : null,
        lng: Number.isFinite(lng) ? lng : null,
        cityId,
        source: "trusted_catalog",
      });
    }
    for (const block of src.split(/LuxHotel\(/).slice(1)) {
      const id = dartField(block, "id") || dartField(block, "placeId");
      const title = dartField(block, "name");
      if (!title) continue;
      const key = normalizeTitle(title);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      places.push({
        id: id || key,
        title,
        category: "hotel",
        categoryFamily: "hotel",
        location: dartField(block, "neighborhood"),
        description: "",
        lat: null,
        lng: null,
        cityId,
        source: "trusted_catalog",
      });
    }
  }
  return places;
}

export function detectCustomerCategoryIntent(query) {
  const q = String(query || "").toLowerCase();
  if (/\b(hotel|hotels|resort|stay|lodging|where (?:should|can) we stay)\b/.test(q)) {
    return "hotel";
  }
  if (
    /\b(restaurant|dining|dinner|lunch|brunch|breakfast|eat|cuisine|steakhouse|sushi)\b/.test(
      q,
    )
  ) {
    return "dining";
  }
  if (/\b(show|shows|nightlife|concert|entertainment|club|theater|theatre)\b/.test(q)) {
    return "entertainment";
  }
  if (/\b(attraction|attractions|museum|park|things to do|sightseeing)\b/.test(q)) {
    return "attraction";
  }
  return null;
}

function daysSince(iso) {
  const t = Date.parse(iso || "");
  if (!Number.isFinite(t)) return null;
  return Math.max(0, (Date.now() - t) / 86400000);
}

export function factualFreshness(checkedAt) {
  const ageDays = daysSince(checkedAt);
  if (ageDays == null) {
    return { checkedAt: checkedAt || null, ageDays: null, stale: true, status: "unknown" };
  }
  const stale = ageDays > FRESHNESS_STALE_DAYS;
  return {
    checkedAt,
    ageDays: Math.round(ageDays * 10) / 10,
    stale,
    status: stale ? "stale" : "fresh",
  };
}

function isTemporaryClosureLanguage(text) {
  return /\bclosed\s+(on\s+)?(monday|tuesday|wednesday|thursday|friday|saturday|sunday|weekdays|weekends|mondays|tuesdays|wednesdays)\b/i.test(
    text,
  );
}

function nameWindow(text, name) {
  const blob = String(text || "");
  const n = String(name || "").trim();
  if (!blob || !n) return blob.slice(0, 800);
  const idx = blob.toLowerCase().indexOf(n.toLowerCase());
  if (idx < 0) return "";
  return blob.slice(Math.max(0, idx - 180), Math.min(blob.length, idx + n.length + 220));
}

/**
 * High-precision operating-status signals. Temporary weekday closures are ignored.
 * Returns unknown unless a strong phrase sits near the venue name.
 */
export function detectOperatingSignals(text, entityName) {
  const window = nameWindow(text, entityName);
  if (!window) {
    return { status: "unknown", evidence: null, successorTitle: null };
  }
  if (isTemporaryClosureLanguage(window) && !/\bpermanently closed|closed permanently|closed for good\b/i.test(window)) {
    return { status: "unknown", evidence: null, successorTitle: null };
  }
  if (
    /\b(permanently closed|closed permanently|closed for good|closed its doors|has closed|went out of business|ceased operations|is now closed)\b/i.test(
      window,
    )
  ) {
    return {
      status: "closed",
      evidence: window.slice(0, 280),
      successorTitle: null,
    };
  }
  const rebrand = window.match(
    /\b(?:rebranded as|renamed(?:\s+to)?|now called|formerly known as|formerly named)\s+([A-Z][\w'’&.\- ]{1,60})/i,
  );
  if (rebrand || /\b(rebranded as|now called|formerly known as)\b/i.test(window)) {
    return {
      status: "rebranded",
      evidence: window.slice(0, 280),
      successorTitle: rebrand?.[1]?.trim() || null,
    };
  }
  const relocated = window.match(
    /\b(?:relocated to|has relocated|moved to|new location at|now located at)\s+([^.]{4,80})/i,
  );
  if (relocated || /\b(relocated to|has relocated|moved to a new)\b/i.test(window)) {
    return {
      status: "relocated",
      evidence: window.slice(0, 280),
      successorTitle: null,
      newLocation: relocated?.[1]?.trim() || null,
    };
  }
  return { status: "unknown", evidence: null, successorTitle: null };
}

function evidenceBlob(entity) {
  const bits = [
    entity?.description,
    entity?.whySpecial,
    entity?.note,
    entity?.location,
    entity?.practical?.hoursSnippet,
  ];
  for (const ev of entity?.evidence || []) {
    if (typeof ev === "string") bits.push(ev);
    else if (ev && typeof ev === "object") {
      bits.push(ev.snippet, ev.text, ev.note, ev.kind);
    }
  }
  return bits.filter(Boolean).join(" \n ");
}

export function ensureDestinationMaintenance(cityId) {
  const id = String(cityId || "").trim().toLowerCase();
  if (!id) return null;
  fs.mkdirSync(maintenanceDir(id), { recursive: true });
  const existing = readJson(factsPath(id), null);
  if (existing?.schema === "luxora_knowledge_maintenance_facts_v1") return existing;
  const seeded = {
    schema: "luxora_knowledge_maintenance_facts_v1",
    cityId: id,
    updatedAtUtc: new Date().toISOString(),
    entities: {},
  };
  if (id === "orlando") {
    for (const fact of DINING_VENUE_FACTS) {
      seeded.entities[normalizeTitle(fact.canonicalTitle)] = {
        canonicalTitle: fact.canonicalTitle,
        aliases: fact.aliases || [],
        categoryFamily: "dining",
        status: fact.status,
        recommendable: fact.recommendable === true,
        successorTitle: fact.successorTitle || null,
        location: fact.location || null,
        cuisines: fact.cuisines || [],
        meals: fact.meals || [],
        evidence: fact.evidence,
        checkedAt: fact.checkedAt,
        retainedHistorically: true,
        source: "dining_venue_facts",
      };
    }
  }
  writeJson(factsPath(id), seeded);
  FACTS_CACHE.set(id, seeded);
  return seeded;
}

export function loadMaintenanceFacts(cityId) {
  const id = String(cityId || "").trim().toLowerCase();
  if (!id) return { schema: "luxora_knowledge_maintenance_facts_v1", cityId: id, entities: {} };
  if (FACTS_CACHE.has(id)) return FACTS_CACHE.get(id);
  const existing = readJson(factsPath(id), null);
  if (existing?.schema === "luxora_knowledge_maintenance_facts_v1") {
    FACTS_CACHE.set(id, existing);
    return existing;
  }
  return ensureDestinationMaintenance(id);
}

function persistFacts(cityId, doc) {
  const next = {
    ...doc,
    schema: "luxora_knowledge_maintenance_facts_v1",
    cityId,
    updatedAtUtc: new Date().toISOString(),
  };
  writeJson(factsPath(cityId), next);
  FACTS_CACHE.set(cityId, next);
  return next;
}

export function lookupMaintenanceFact(title, cityId) {
  const dining = diningVenueFacts(title);
  const orlandoScope = !cityId || String(cityId).toLowerCase() === "orlando";
  if (dining && orlandoScope) {
    return {
      canonicalTitle: dining.canonicalTitle,
      status: dining.status,
      recommendable: dining.recommendable === true,
      successorTitle: dining.successorTitle || null,
      location: dining.location || null,
      cuisines: dining.cuisines || [],
      meals: dining.meals || [],
      categoryFamily: "dining",
      checkedAt: dining.checkedAt,
      evidence: dining.evidence,
      source: "dining_venue_facts",
    };
  }
  const facts = loadMaintenanceFacts(cityId);
  const n = normalizeTitle(title);
  if (!n) return null;
  if (facts.entities?.[n]) return facts.entities[n];
  for (const row of Object.values(facts.entities || {})) {
    const aliases = [row.canonicalTitle, ...(row.aliases || [])].map(normalizeTitle);
    if (aliases.includes(n)) return row;
  }
  return dining && orlandoScope
    ? {
        canonicalTitle: dining.canonicalTitle,
        status: dining.status,
        recommendable: dining.recommendable === true,
        successorTitle: dining.successorTitle || null,
        location: dining.location || null,
        cuisines: dining.cuisines || [],
        meals: dining.meals || [],
        categoryFamily: "dining",
        checkedAt: dining.checkedAt,
        evidence: dining.evidence,
        source: "dining_venue_facts",
      }
    : null;
}

function recordHistory(cityId, row) {
  appendJsonl(historyPath(cityId), {
    ...row,
    cityId,
    atUtc: new Date().toISOString(),
  });
}

export function upsertMaintenanceFact(cityId, fact) {
  const doc = loadMaintenanceFacts(cityId);
  const key = normalizeTitle(fact.canonicalTitle || fact.title);
  if (!key) return doc;
  const prev = doc.entities[key] || null;
  const next = {
    ...(prev || {}),
    ...fact,
    canonicalTitle: fact.canonicalTitle || fact.title,
    retainedHistorically: true,
    updatedAtUtc: new Date().toISOString(),
  };
  doc.entities[key] = next;
  persistFacts(cityId, doc);
  if (
    !prev ||
    prev.status !== next.status ||
    prev.recommendable !== next.recommendable ||
    prev.location !== next.location
  ) {
    recordHistory(cityId, {
      kind: "fact_update",
      title: next.canonicalTitle,
      previousStatus: prev?.status || null,
      status: next.status,
      recommendable: next.recommendable === true,
      evidence: next.evidence || null,
    });
  }
  return next;
}

function destFor(cityId, dest) {
  return dest || destinationById(cityId) || null;
}

function orlandoOrUnknownDiningClosed(cityId, name) {
  if (cityId && cityId !== "orlando") return false;
  return isClosedOrStaleDiningName(name);
}

export function geographicAccuracy(entity, cityId, dest) {
  const identity = destFor(cityId, dest);
  if (!identity) return { ok: true, reason: null };
  const blob = `${entity?.title || entity?.name || ""} ${entity?.location || ""} ${entity?.description || ""}`;
  if (textConflictsWithDestination(blob, identity)) {
    return { ok: false, reason: "off_destination_identity" };
  }
  const lat = Number(entity?.lat ?? entity?.latitude ?? entity?.geo?.lat);
  const lng = Number(entity?.lng ?? entity?.longitude ?? entity?.geo?.lng);
  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    if (!coordinatesBelongToDestination(lat, lng, identity, { slackMiles: 8 })) {
      return { ok: false, reason: "off_destination_coordinates" };
    }
  }
  return { ok: true, reason: null };
}

export function categoryMatchesEntity(entity, requestedCategory) {
  if (!requestedCategory) return true;
  const have = categoryFamily(entity?.categoryFamily || entity?.category);
  if (!have || have === "unknown") return requestedCategory !== "dining" ? true : have === "dining";
  return have === requestedCategory;
}

export function evaluateCustomerEligibility(entity, opts = {}) {
  const cityId = String(opts.cityId || entity?.cityId || "").toLowerCase();
  const title = entity?.title || entity?.name || "";
  const dest = destFor(cityId, opts.dest);
  const reasons = [];
  const fact = lookupMaintenanceFact(title, cityId) || null;
  const orlandoScope = !cityId || cityId === "orlando";
  const diningFact = orlandoScope ? diningVenueFacts(title) : null;
  const detected = detectOperatingSignals(evidenceBlob(entity), title);

  let status =
    entity?.operatingStatus ||
    fact?.status ||
    diningFact?.status ||
    (detected.status !== "unknown" ? detected.status : "unknown");
  if (!OPERATING_STATUSES.includes(status) && status !== "intel_verified" && status !== "unverified") {
    status = "unknown";
  }

  if (orlandoScope && isClosedOrStaleDiningName(title)) {
    reasons.push("closed_or_stale_dining_name");
  }
  if (INVALID_STATUSES.has(status)) {
    reasons.push(`operating_status_${status}`);
  } else if (diningFact && diningFact.recommendable !== true) {
    reasons.push(`operating_status_${diningFact.status || "closed"}`);
  } else if (fact && fact.recommendable === false && INVALID_STATUSES.has(fact.status)) {
    reasons.push(`operating_status_${fact.status}`);
  }
  if (entity?.recommendable === false && !INVALID_STATUSES.has(entity?.operatingStatus)) {
    reasons.push("marked_unrecommendable");
  }
  if (entity?.rejected === true && INVALID_STATUSES.has(entity?.operatingStatus)) {
    reasons.push("historically_invalid");
  }

  const geo = geographicAccuracy(
    {
      ...entity,
      title,
      lat: entity?.lat ?? entity?.latitude ?? entity?.geo?.lat,
      lng: entity?.lng ?? entity?.longitude ?? entity?.geo?.lng,
    },
    cityId,
    dest,
  );
  if (!geo.ok) reasons.push(geo.reason);
  if (fact?.geoReason && geo.ok) reasons.push(fact.geoReason);

  if (opts.requestedCategory && !categoryMatchesEntity(entity, opts.requestedCategory)) {
    reasons.push("wrong_category");
  }

  if (opts.mealSlot) {
    const mealPlace = {
      ...entity,
      title,
      venueFacts: diningFact,
      meals: fact?.meals || diningFact?.meals || entity?.meals,
    };
    if (!mealMatchesPlace(mealPlace, opts.mealSlot)) reasons.push("wrong_meal_period");
  }

  if (opts.cuisines?.length) {
    const cuisinePlace = {
      ...entity,
      title,
      venueFacts: diningFact,
      cuisines: fact?.cuisines || diningFact?.cuisines || entity?.cuisines,
    };
    if (!cuisineMatchesPlace(cuisinePlace, opts.cuisines)) reasons.push("wrong_cuisine");
  }

  const freshness = factualFreshness(fact?.checkedAt || diningFact?.checkedAt || entity?.checkedAt);
  const eligible = reasons.length === 0;
  return {
    title,
    cityId,
    eligible,
    reasons,
    operatingStatus: status,
    recommendable: eligible,
    retainedHistorically: true,
    freshness,
    fact,
    detected,
  };
}

export function isExcludedFromCustomerRecommendations(title, cityId, entity = null) {
  const verdict = evaluateCustomerEligibility(
    { ...(entity || {}), title: title || entity?.title || entity?.name, cityId },
    { cityId },
  );
  return verdict.eligible !== true;
}

export function historicalRecordFor(title, cityId) {
  const fact = lookupMaintenanceFact(title, cityId);
  const catalog = loadDestinationCatalog(cityId).find(
    (p) => normalizeTitle(p.title) === normalizeTitle(title),
  );
  const experience = listExperiences(cityId).find(
    (e) => normalizeTitle(e.name) === normalizeTitle(title),
  );
  return {
    title,
    cityId,
    retainedHistorically: Boolean(fact || catalog || experience),
    fact: fact || null,
    catalog: catalog
      ? { id: catalog.id, title: catalog.title, location: catalog.location, description: catalog.description }
      : null,
    experience: experience
      ? {
          id: experience.id,
          name: experience.name,
          status: experience.status,
          operatingStatus: experience.operatingStatus || null,
          itineraryReady: experience.itineraryReady === true,
        }
      : null,
  };
}

function cuisineInventory(places) {
  const counts = Object.fromEntries(CUISINE_TARGETS.map((c) => [c, 0]));
  for (const p of places) {
    if (categoryFamily(p.categoryFamily || p.category) !== "dining") continue;
    const blob = `${p.title || ""} ${p.description || ""} ${(p.cuisines || []).join(" ")} ${(p.moodTags || []).join(" ")}`.toLowerCase();
    const owned = new Set((p.cuisines || []).map((c) => String(c).toLowerCase()));
    for (const cuisine of CUISINE_TARGETS) {
      if (owned.has(cuisine) || blob.includes(cuisine)) counts[cuisine] += 1;
    }
  }
  return counts;
}

export function inventoryDeficiencies(cityId, { dest = null } = {}) {
  const identity = destFor(cityId, dest);
  const catalog = loadDestinationCatalog(cityId);
  const experiences = listExperiences(cityId);
  const recommendable = [];

  for (const place of catalog) {
    const verdict = evaluateCustomerEligibility(place, { cityId, dest: identity });
    if (verdict.eligible) recommendable.push({ ...place, operatingStatus: verdict.operatingStatus });
  }
  for (const exp of experiences) {
    const entity = {
      title: exp.name,
      name: exp.name,
      category: exp.category,
      categoryFamily: categoryFamily(exp.category),
      location: exp.geo?.area || exp.practical?.area || "",
      description: exp.whySpecial || exp.description || "",
      lat: exp.geo?.lat,
      lng: exp.geo?.lng,
      cityId,
      operatingStatus: exp.operatingStatus,
      recommendable: exp.recommendable,
      cuisines: exp.cuisines,
    };
    const verified = exp.itineraryReady === true || exp.operationalFactsVerified === true;
    if (!verified) continue;
    const verdict = evaluateCustomerEligibility(entity, { cityId, dest: identity });
    if (verdict.eligible) recommendable.push(entity);
  }

  const byCategory = { dining: 0, hotel: 0, attraction: 0, entertainment: 0 };
  for (const row of recommendable) {
    const fam = categoryFamily(row.categoryFamily || row.category);
    if (byCategory[fam] != null) byCategory[fam] += 1;
  }
  const cuisines = cuisineInventory(recommendable);
  const underservedCuisines = CUISINE_TARGETS.filter((c) => (cuisines[c] || 0) < 2);
  const categoryGaps = MAINTENANCE_CATEGORIES.filter((c) => (byCategory[c] || 0) < 2);
  const questions = [];
  const cityName = identity?.city || cityId;

  for (const cuisine of underservedCuisines) {
    questions.push({
      question: `Which currently operating ${cuisine} restaurants in ${cityName} can be independently verified?`,
      category: "dining",
      cuisine,
      priority: 1,
      status: "open",
      origin: "underserved_cuisine_deficiency",
      generationKind: "self_generated",
    });
  }
  for (const cat of MAINTENANCE_CATEGORIES) {
    const label =
      cat === "hotel"
        ? "hotels and lodging"
        : cat === "attraction"
          ? "attractions"
          : cat === "entertainment"
            ? "entertainment venues"
            : "dining";
    const gap = categoryGaps.includes(cat);
    questions.push({
      question: gap
        ? `Which currently operating ${label} in ${cityName} are missing from verified inventory?`
        : `Which ${cityName} ${label} need operating-status, relocation, or rebranding re-verification?`,
      category: cat,
      priority: gap ? 1 : 2,
      status: "open",
      origin: gap ? "category_inventory_deficiency" : "category_maintenance",
      generationKind: "self_generated",
      inventoryCount: byCategory[cat] || 0,
    });
  }
  questions.push({
    question: `Which ${cityName} restaurants, hotels, attractions, or entertainment venues have closed, relocated, or rebranded and must stay out of recommendations?`,
    category: "maintenance",
    priority: 1,
    status: "open",
    origin: "operating_status_freshness",
    generationKind: "self_generated",
  });

  return {
    cityId,
    destinationNeutral: true,
    recommendableN: recommendable.length,
    byCategory,
    cuisines,
    underservedCuisines,
    categoryGaps,
    questions,
  };
}

function applyInvalidToExperience(cityId, exp, verdict) {
  if (!exp?.id) return exp;
  const next = upsertExperience(cityId, {
    ...exp,
    operatingStatus: verdict.operatingStatus,
    recommendable: false,
    retainedHistorically: true,
    itineraryReady: false,
    maintenanceReasons: verdict.reasons,
    lifecycle: exp.lifecycle || "continuously_maintained",
    note: `Historically retained; excluded from customer recommendations (${verdict.reasons.join(", ")})`,
  });
  recordHistory(cityId, {
    kind: "excluded_from_recommendations",
    title: exp.name,
    experienceId: exp.id,
    reasons: verdict.reasons,
    operatingStatus: verdict.operatingStatus,
    retainedHistorically: true,
  });
  return next;
}

export function runKnowledgeMaintenancePass(cityId, { dest = null } = {}) {
  const id = String(cityId || "").trim().toLowerCase();
  if (!id) return { ok: false, reason: "city_required" };
  const identity = destFor(id, dest);
  ensureDestinationMaintenance(id);
  recategorizeKnowledgeLibrary({ cityIds: [id] });

  const catalog = loadDestinationCatalog(id);
  const retained = [];
  const excluded = [];
  const detectedChanges = [];

  for (const place of catalog) {
    const detected = detectOperatingSignals(
      `${place.title} ${place.description} ${place.location}`,
      place.title,
    );
    const dining = diningVenueFacts(place.title);
    let status = dining?.status || (detected.status !== "unknown" ? detected.status : "unknown");
    let recommendable = dining ? dining.recommendable === true : !INVALID_STATUSES.has(status);
    if (detected.status !== "unknown" && !dining) {
      status = detected.status;
      recommendable = false;
      detectedChanges.push({
        title: place.title,
        status,
        evidence: detected.evidence,
        source: "catalog_text",
      });
    }
    const geo = geographicAccuracy(place, id, identity);
    if (!geo.ok) recommendable = false;
    upsertMaintenanceFact(id, {
      canonicalTitle: dining?.canonicalTitle || place.title,
      aliases: dining?.aliases || [],
      categoryFamily: place.categoryFamily,
      status: dining?.status || status,
      recommendable: dining ? dining.recommendable === true && geo.ok : recommendable,
      successorTitle: dining?.successorTitle || detected.successorTitle || null,
      location: dining?.location || place.location || null,
      lat: place.lat,
      lng: place.lng,
      cuisines: dining?.cuisines || [],
      meals: dining?.meals || [],
      evidence: dining?.evidence || detected.evidence || place.description || null,
      checkedAt: dining?.checkedAt || (detected.status !== "unknown" ? new Date().toISOString().slice(0, 10) : null),
      source: dining ? "dining_venue_facts" : detected.status !== "unknown" ? "catalog_evidence" : "catalog_inventory",
      geoReason: geo.ok ? null : geo.reason,
    });
    const verdict = evaluateCustomerEligibility(place, { cityId: id, dest: identity });
    if (!verdict.eligible) {
      excluded.push({ title: place.title, reasons: verdict.reasons, source: "catalog" });
      retained.push(historicalRecordFor(place.title, id));
    }
  }

  for (const exp of listExperiences(id)) {
    if (
      exp.rejected === true &&
      !INVALID_STATUSES.has(exp.operatingStatus) &&
      !(orlandoOrUnknownDiningClosed(id, exp.name))
    ) {
      continue;
    }
    if (isChromeCandidate(exp.name)) {
      upsertExperience(id, {
        ...exp,
        rejected: true,
        status: "rejected",
        rejectReason: "chrome_or_non_place_heading",
        itineraryReady: false,
        operationalFactsVerified: false,
        recommendable: false,
        retainedHistorically: true,
        lifecycle: "historically_retained_excluded",
      });
      excluded.push({
        title: exp.name,
        reasons: ["chrome_or_non_place_heading"],
        source: "experience",
      });
      retained.push(historicalRecordFor(exp.name, id));
      continue;
    }
    const entity = {
      title: exp.name,
      name: exp.name,
      category: exp.category,
      location: exp.geo?.area || exp.practical?.area || "",
      description: exp.whySpecial || exp.description || exp.note || "",
      lat: exp.geo?.lat,
      lng: exp.geo?.lng,
      geo: exp.geo,
      evidence: exp.evidence,
      cityId: id,
      operatingStatus: exp.operatingStatus,
      recommendable: exp.recommendable,
    };
    const detected = detectOperatingSignals(evidenceBlob(entity), exp.name);
    if (detected.status !== "unknown") {
      upsertMaintenanceFact(id, {
        canonicalTitle: exp.name,
        categoryFamily: categoryFamily(exp.category),
        status: detected.status,
        recommendable: false,
        successorTitle: detected.successorTitle,
        location: detected.newLocation || entity.location,
        evidence: detected.evidence,
        checkedAt: new Date().toISOString().slice(0, 10),
        source: "experience_evidence",
      });
      detectedChanges.push({
        title: exp.name,
        status: detected.status,
        evidence: detected.evidence,
        source: "experience_evidence",
      });
    }
    const verdict = evaluateCustomerEligibility(entity, { cityId: id, dest: identity });
    if (!verdict.eligible) {
      applyInvalidToExperience(id, exp, verdict);
      excluded.push({ title: exp.name, reasons: verdict.reasons, source: "experience" });
      retained.push(historicalRecordFor(exp.name, id));
    } else if (exp.retainedHistorically && exp.recommendable === false && verdict.eligible) {
      // Do not auto-restore without new open evidence.
    } else {
      upsertExperience(id, {
        ...exp,
        operatingStatus: verdict.operatingStatus,
        factualFreshness: verdict.freshness,
      });
    }
  }

  const deficiencies = inventoryDeficiencies(id, { dest: identity });
  for (const q of deficiencies.questions.slice(0, 8)) {
    pushResearchQuestion(id, q);
  }
  if (deficiencies.underservedCuisines.length || deficiencies.categoryGaps.length) {
    pushDeficiency(id, {
      subject: "verified_inventory_deficiency",
      detail: `Underserved cuisines: ${deficiencies.underservedCuisines.slice(0, 8).join(", ") || "none"}. Category gaps: ${deficiencies.categoryGaps.join(", ") || "none"}.`,
      severity: "high",
      origin: "knowledge_maintenance",
      underservedCuisines: deficiencies.underservedCuisines,
      categoryGaps: deficiencies.categoryGaps,
      byCategory: deficiencies.byCategory,
    });
  }

  const pass = {
    schema: "luxora_knowledge_maintenance_pass_v1",
    ok: true,
    cityId: id,
    atUtc: new Date().toISOString(),
    destinationNeutral: true,
    catalogN: catalog.length,
    excludedN: excluded.length,
    retainedHistoricallyN: retained.length,
    detectedChangesN: detectedChanges.length,
    detectedChanges: detectedChanges.slice(0, 20),
    excludedSample: excluded.slice(0, 20),
    deficiencies: {
      byCategory: deficiencies.byCategory,
      underservedCuisines: deficiencies.underservedCuisines,
      categoryGaps: deficiencies.categoryGaps,
      questionN: deficiencies.questions.length,
    },
    additionalSpending: false,
    fabricatedClosures: false,
  };
  writeJson(latestPassPath(id), pass);
  writeJson(path.join(intelligenceRoot(), "maintenance_latest.json"), {
    schema: "luxora_knowledge_maintenance_index_v1",
    atUtc: pass.atUtc,
    lastCityId: id,
    destinationNeutral: true,
  });
  return pass;
}

export function runKnowledgeMaintenanceForEligibleDestinations() {
  const cityIds = researchEligibleCityIds();
  const passes = [];
  for (const cityId of cityIds) {
    passes.push(runKnowledgeMaintenancePass(cityId));
  }
  return {
    schema: "luxora_knowledge_maintenance_fleet_v1",
    atUtc: new Date().toISOString(),
    cityIds,
    passes: passes.map((p) => ({
      cityId: p.cityId,
      excludedN: p.excludedN,
      catalogN: p.catalogN,
      underservedCuisines: p.deficiencies?.underservedCuisines || [],
      categoryGaps: p.deficiencies?.categoryGaps || [],
      byCategory: p.deficiencies?.byCategory || {},
    })),
    destinationNeutral: true,
    additionalSpending: false,
  };
}

export function maintenanceStatus(cityId = null) {
  const cityIds = cityId ? [cityId] : researchEligibleCityIds();
  return {
    schema: "luxora_knowledge_maintenance_status_v1",
    atUtc: new Date().toISOString(),
    destinationNeutral: true,
    destinations: cityIds.map((id) => {
      const latest = readJson(latestPassPath(id), null);
      const facts = readJson(factsPath(id), { entities: {} });
      const historicalInvalid = Object.values(facts.entities || {}).filter(
        (e) => e.recommendable === false || INVALID_STATUSES.has(e.status),
      );
      return {
        cityId: id,
        factsN: Object.keys(facts.entities || {}).length,
        historicalInvalidN: historicalInvalid.length,
        historicalInvalidSample: historicalInvalid.slice(0, 8).map((e) => ({
          title: e.canonicalTitle,
          status: e.status,
          recommendable: e.recommendable === true,
          retainedHistorically: e.retainedHistorically === true,
        })),
        latestPass: latest
          ? {
              atUtc: latest.atUtc,
              excludedN: latest.excludedN,
              catalogN: latest.catalogN,
              deficiencies: latest.deficiencies,
            }
          : null,
      };
    }),
  };
}

export function filterCustomerHints(hints, { cityId, query } = {}) {
  const requestedCategory = detectCustomerCategoryIntent(query);
  return (hints || []).filter((h) => {
    const entity = {
      title: h.title,
      category: h.category,
      location: h.location,
      description: h.description,
      cityId,
    };
    const verdict = evaluateCustomerEligibility(entity, {
      cityId,
      requestedCategory,
    });
    return verdict.eligible;
  });
}

export function unsupportedMaintenanceReplyClaims(reply, cityId) {
  const text = String(reply || "");
  const issues = [];
  const facts = loadMaintenanceFacts(cityId);
  for (const row of Object.values(facts.entities || {})) {
    if (row.recommendable === false || INVALID_STATUSES.has(row.status)) {
      const title = String(row.canonicalTitle || "").trim();
      if (title.length >= 3) {
        const re = new RegExp(`\\b${title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
        if (re.test(text)) issues.push("closed_or_stale_venue_name");
      }
    }
  }
  return [...new Set(issues)];
}

export function inheritMaintenanceGatesForNewDestination(destination) {
  const cityId = String(destination?.destinationId || destination?.cityId || "")
    .trim()
    .toLowerCase();
  if (!cityId) return { ok: false, reason: "destination_required" };
  const facts = ensureDestinationMaintenance(cityId);
  const sampleClosed = evaluateCustomerEligibility(
    {
      title: "Sample Closed Venue",
      cityId,
      operatingStatus: "closed",
      recommendable: false,
      category: "dining",
    },
    { cityId, dest: destination },
  );
  const sampleGeo = evaluateCustomerEligibility(
    {
      title: "Far Away Venue",
      cityId,
      category: "attraction",
      lat: Number(destination?.geo?.hubLat) + 12,
      lng: Number(destination?.geo?.hubLng) + 12,
    },
    { cityId, dest: destination },
  );
  const deficiencies = inventoryDeficiencies(cityId, { dest: destination });
  return {
    ok: true,
    cityId,
    inheritedWithoutCodeChange: true,
    factsSchema: facts.schema,
    closedExcluded: sampleClosed.eligible === false,
    outOfAreaExcluded: sampleGeo.eligible === false,
    deficiencyQuestionsIncludeHotels: deficiencies.questions.some((q) => q.category === "hotel"),
    deficiencyQuestionsIncludeAttractions: deficiencies.questions.some(
      (q) => q.category === "attraction",
    ),
    deficiencyQuestionsIncludeEntertainment: deficiencies.questions.some(
      (q) => q.category === "entertainment",
    ),
    deficiencyQuestionsIncludeCuisine: deficiencies.questions.some(
      (q) => q.origin === "underserved_cuisine_deficiency",
    ),
  };
}
