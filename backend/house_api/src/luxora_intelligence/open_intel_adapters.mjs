/**
 * Destination-bounded adapters. Open data is a discovery lead, never an automatic fact.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { destinationById } from "./destination_registry.mjs";
import { destinationBbox, diningRadiusMiles, pointInBbox } from "./open_intel_geo.mjs";
import {
  coordinatesBelongToDestination,
  milesBetween as identityMilesBetween,
} from "./destination_identity.mjs";
import { openIntelFetch } from "./open_intel_fetch.mjs";
import { assertBudget, recordUsage } from "./open_intel_budget.mjs";
import {
  credentialPresent,
  readProviderSecret,
  braveBillingAuthorized,
} from "./open_intel_credentials.mjs";
import { OPEN_INTEL_PROVIDERS } from "./open_intel_registry.mjs";
import { INTELLIGENCE_ROOT } from "./knowledge_store.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "../../../..");

const CHAIN_RE =
  /\b(mcdonald'?s|burger king|wendy'?s|subway|starbucks|dunkin|ihop|applebee'?s|chili'?s|olive garden|taco bell|kfc|popeyes|chipotle|domino'?s|pizza hut|papa john|checkers|rally'?s|krispy krunchy|sonic|arby'?s|five guys|chick-fil-a|panda express|red lobster|qdoba|moe'?s southwest|burgerfi|hungry howie|bubba gump|it'?s just wings|outback|longhorn|texas roadhouse|cracker barrel|denny'?s|waffle house|buffalo wild wings|wingstop|panda express|carrabba|bonefish|cheesecake factory|yard house|hard rock cafe|rainforest cafe|little caesars|p\.?f\.? chang|perkins restaurant|famous dave'?s|culver'?s|bob evans)\b/i;

export function isNationalChain(name) {
  return CHAIN_RE.test(String(name || ""));
}

function cacheDir(cityId) {
  const dir = path.join(INTELLIGENCE_ROOT, "open_data", cityId);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function readCache(cityId, name, maxAgeMs) {
  const fp = path.join(cacheDir(cityId), name);
  try {
    if (!fs.existsSync(fp)) return null;
    const row = JSON.parse(fs.readFileSync(fp, "utf8"));
    if (Date.now() - Date.parse(row.atUtc || 0) > maxAgeMs) return null;
    return row;
  } catch {
    return null;
  }
}

function writeCache(cityId, name, payload) {
  const fp = path.join(cacheDir(cityId), name);
  fs.writeFileSync(fp, JSON.stringify({ atUtc: new Date().toISOString(), ...payload }, null, 2));
  return fp;
}

function destOrThrow(cityId) {
  const dest = destinationById(cityId);
  if (!dest) throw new Error("unknown_destination");
  return dest;
}

export async function fetchNwsSnapshot(cityId) {
  const dest = destOrThrow(cityId);
  const cached = readCache(cityId, "nws.json", 45 * 60 * 1000);
  if (cached?.forecast) return { ...cached, cacheHit: true };
  const bbox = destinationBbox(dest, { radiusMiles: diningRadiusMiles(dest) });
  if (!bbox) return { ok: false, reason: "missing_geo" };
  const points = await openIntelFetch({
    providerId: "nws",
    cityId,
    url: `https://api.weather.gov/points/${bbox.hubLat},${bbox.hubLng}`,
    headers: { accept: "application/geo+json" },
  });
  if (!points.ok) return { ok: false, reason: points.reason, provider: "nws" };
  const forecastUrl = points.json?.properties?.forecast;
  if (!forecastUrl) return { ok: false, reason: "missing_forecast_url", provider: "nws" };
  const forecast = await openIntelFetch({
    providerId: "nws",
    cityId,
    url: forecastUrl,
    headers: { accept: "application/geo+json" },
  });
  if (!forecast.ok) return { ok: false, reason: forecast.reason, provider: "nws" };
  const periods = (forecast.json?.properties?.periods || []).slice(0, 4).map((p) => ({
    name: p.name,
    temperature: p.temperature,
    temperatureUnit: p.temperatureUnit,
    shortForecast: p.shortForecast,
    wind: p.windSpeed,
  }));
  const payload = {
    ok: true,
    provider: "nws",
    city: points.json?.properties?.relativeLocation?.properties?.city || dest.city,
    periods,
    attribution: "National Weather Service",
    verifiedOperationalFacts: false,
  };
  writeCache(cityId, "nws.json", payload);
  return payload;
}

export async function fetchWikidataRestaurants(cityId, { limit = 24 } = {}) {
  const dest = destOrThrow(cityId);
  const cached = readCache(cityId, "wikidata_restaurants.json", 12 * 60 * 60 * 1000);
  if (cached?.places) return { ...cached, cacheHit: true };
  const bbox = destinationBbox(dest, { radiusMiles: diningRadiusMiles(dest) });
  if (!bbox) return { ok: false, reason: "missing_geo" };
  const radiusKm = Math.round(diningRadiusMiles(dest) * 1.609);
  const sparql = `SELECT ?item ?itemLabel ?coord ?website WHERE {
    SERVICE wikibase:around {
      ?item wdt:P625 ?coord .
      bd:serviceParam wikibase:center "Point(${bbox.hubLng} ${bbox.hubLat})"^^geo:wktLiteral .
      bd:serviceParam wikibase:radius "${radiusKm}" .
    }
    ?item wdt:P31/wdt:P279* wd:Q11707 .
    OPTIONAL { ?item wdt:P856 ?website }
    SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
  } LIMIT ${Math.min(40, limit)}`;
  const url =
    "https://query.wikidata.org/sparql?format=json&query=" + encodeURIComponent(sparql);
  const res = await openIntelFetch({
    providerId: "wikidata",
    cityId,
    url,
    headers: { accept: "application/sparql-results+json" },
  });
  if (!res.ok) return { ok: false, reason: res.reason, provider: "wikidata" };
  const seen = new Set();
  const places = [];
  for (const b of res.json?.results?.bindings || []) {
    const name = b.itemLabel?.value;
    if (!name || seen.has(name.toLowerCase()) || isNationalChain(name)) continue;
    seen.add(name.toLowerCase());
    const coord = String(b.coord?.value || "");
    const m = coord.match(/Point\(([-\d.]+) ([-\d.]+)\)/);
    places.push({
      name,
      website: b.website?.value || null,
      lng: m ? Number(m[1]) : null,
      lat: m ? Number(m[2]) : null,
      sourceId: b.item?.value || null,
      sourceUrl: b.item?.value || "https://www.wikidata.org/",
      provider: "wikidata",
      license: "CC0",
    });
  }
  const payload = { ok: true, provider: "wikidata", places, attribution: "Wikidata CC0" };
  writeCache(cityId, "wikidata_restaurants.json", payload);
  return payload;
}

export async function fetchWikidataLodgingAndAttractions(cityId, { limit = 20 } = {}) {
  const dest = destOrThrow(cityId);
  const cached = readCache(cityId, "wikidata_lodging_attractions.json", 12 * 60 * 60 * 1000);
  if (cached?.places) return { ...cached, cacheHit: true };
  const bbox = destinationBbox(dest, { radiusMiles: dest.geo?.radiusMiles || 40 });
  if (!bbox) return { ok: false, reason: "missing_geo" };
  const radiusKm = Math.round((dest.geo?.radiusMiles || 40) * 1.609);
  const sparql = `SELECT ?item ?itemLabel ?coord ?website ?class WHERE {
    SERVICE wikibase:around {
      ?item wdt:P625 ?coord .
      bd:serviceParam wikibase:center "Point(${bbox.hubLng} ${bbox.hubLat})"^^geo:wktLiteral .
      bd:serviceParam wikibase:radius "${radiusKm}" .
    }
    VALUES ?class { wd:Q27686 wd:Q570116 wd:Q33506 wd:Q839954 wd:Q22698 }
    ?item wdt:P31/wdt:P279* ?class .
    OPTIONAL { ?item wdt:P856 ?website }
    SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
  } LIMIT ${Math.min(40, limit)}`;
  const url =
    "https://query.wikidata.org/sparql?format=json&query=" + encodeURIComponent(sparql);
  const res = await openIntelFetch({
    providerId: "wikidata",
    cityId,
    url,
    headers: { accept: "application/sparql-results+json" },
  });
  if (!res.ok) return { ok: false, reason: res.reason, provider: "wikidata" };
  const seen = new Set();
  const places = [];
  for (const b of res.json?.results?.bindings || []) {
    const name = b.itemLabel?.value;
    if (!name || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    const coord = String(b.coord?.value || "");
    const m = coord.match(/Point\(([-\d.]+) ([-\d.]+)\)/);
    const classId = String(b.class?.value || "");
    const lodging = /Q27686/.test(classId);
    places.push({
      name,
      website: b.website?.value || null,
      lng: m ? Number(m[1]) : null,
      lat: m ? Number(m[2]) : null,
      sourceId: b.item?.value || null,
      sourceUrl: b.item?.value || "https://www.wikidata.org/",
      provider: "wikidata",
      category: lodging ? "lodging" : "attraction",
      license: "CC0",
    });
  }
  const payload = {
    ok: true,
    provider: "wikidata",
    places,
    attribution: "Wikidata CC0",
  };
  writeCache(cityId, "wikidata_lodging_attractions.json", payload);
  return payload;
}

function runPython(args, timeoutMs = 90000) {
  return new Promise((resolve) => {
    const child = spawn("py", args, { cwd: REPO, windowsHide: true });
    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => {
      child.kill();
      resolve({ ok: false, reason: "timeout", stderr: stderr.slice(0, 240) });
    }, timeoutMs);
    child.stdout.on("data", (d) => {
      stdout += d.toString("utf8");
    });
    child.stderr.on("data", (d) => {
      stderr += d.toString("utf8");
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ ok: code === 0, code, stdout, stderr: stderr.slice(0, 400) });
    });
  });
}

export async function fetchOvertureRestaurants(cityId, { limit = 60 } = {}) {
  const dest = destOrThrow(cityId);
  const cached = readCache(cityId, "overture_restaurants.json", 24 * 60 * 60 * 1000);
  if (cached?.places) return { ...cached, cacheHit: true };
  const budget = assertBudget("overture", { cityId, cost: 1 });
  if (!budget.ok) return { ok: false, reason: budget.reason, provider: "overture" };
  const bbox = destinationBbox(dest, { radiusMiles: diningRadiusMiles(dest) });
  if (!bbox) return { ok: false, reason: "missing_geo" };
  const out = path.join(cacheDir(cityId), "overture_raw.json");
  const py = await runPython([
    path.join(REPO, "tool", "overture_places_bbox.py"),
    "--xmin",
    String(bbox.west),
    "--ymin",
    String(bbox.south),
    "--xmax",
    String(bbox.east),
    "--ymax",
    String(bbox.north),
    "--limit",
    String(limit),
    "--out",
    out,
  ]);
  recordUsage("overture", { cityId, cost: 1 });
  if (!py.ok || !fs.existsSync(out)) {
    return { ok: false, reason: py.reason || "overture_extract_failed", provider: "overture" };
  }
  const raw = JSON.parse(fs.readFileSync(out, "utf8"));
  const places = (raw.places || [])
    .filter((p) => p?.name && !isNationalChain(p.name))
    .map((p) => ({
      name: p.name,
      website: p.website || null,
      phone: p.phone || null,
      address: p.address || null,
      lat: p.lat,
      lng: p.lng,
      taxonomy: p.taxonomy || null,
      confidence: p.confidence,
      sourceId: p.id,
      sourceUrl: "https://docs.overturemaps.org/guides/places/",
      provider: "overture",
      license: "CDLA-Permissive-2.0 / Apache-2.0 / CC0 by source",
    }));
  const payload = {
    ok: true,
    provider: "overture",
    release: raw.release,
    globalDownload: false,
    places,
    attribution: "Overture Maps Foundation",
  };
  writeCache(cityId, "overture_restaurants.json", payload);
  return payload;
}

export function loadLocalOsmDining(cityId, { limit = 40 } = {}) {
  const dest = destOrThrow(cityId);
  const bbox = destinationBbox(dest, { radiusMiles: diningRadiusMiles(dest) });
  const fp = path.join(REPO, "assets", "places", "osm_places.json");
  if (!bbox || !fs.existsSync(fp)) {
    return { ok: false, reason: "osm_catalog_missing", provider: "overpass" };
  }
  const rows = JSON.parse(fs.readFileSync(fp, "utf8"));
  const places = [];
  for (const row of rows) {
    if (String(row.category || "") !== "dining") continue;
    if (!row.title || isNationalChain(row.title)) continue;
    if (!pointInBbox(row.latitude, row.longitude, bbox)) continue;
    places.push({
      name: row.title,
      website: row.website || null,
      lat: row.latitude,
      lng: row.longitude,
      address: row.location || null,
      sourceId: row.external_id,
      sourceUrl: row.external_id
        ? `https://www.openstreetmap.org/${String(row.external_id).replace(/^osm-/, "").replace("-", "/")}`
        : "https://www.openstreetmap.org/",
      provider: "osm_local_catalog",
      license: "ODbL",
    });
    if (places.length >= limit) break;
  }
  return {
    ok: true,
    provider: "osm_local_catalog",
    places,
    attribution: "© OpenStreetMap contributors",
    note: "Local destination OSM catalog used because live public Overpass mirrors were HTML/capacity limited.",
  };
}

export async function fetchOverpassRestaurants(cityId, { limit = 30 } = {}) {
  const dest = destOrThrow(cityId);
  const cached = readCache(cityId, "overpass_restaurants.json", 24 * 60 * 60 * 1000);
  if (cached?.places) return { ...cached, cacheHit: true };
  const bbox = destinationBbox(dest, { radiusMiles: diningRadiusMiles(dest) });
  if (!bbox) return { ok: false, reason: "missing_geo" };
  const query = `[out:json][timeout:20];
nwr["amenity"="restaurant"]["name"](${bbox.south},${bbox.west},${bbox.north},${bbox.east});
out center tags ${Math.min(40, limit)};`;
  const hosts = OPEN_INTEL_PROVIDERS.overpass.preferredHosts;
  for (const host of hosts) {
    const res = await openIntelFetch({
      providerId: "overpass",
      cityId,
      url: `https://${host}/api/interpreter`,
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" },
      body: "data=" + encodeURIComponent(query),
    });
    if (!res.ok || !Array.isArray(res.json?.elements)) continue;
    const places = [];
    for (const el of res.json.elements) {
      const name = el.tags?.name;
      if (!name || isNationalChain(name)) continue;
      places.push({
        name,
        website: el.tags?.website || el.tags?.["contact:website"] || null,
        lat: el.lat || el.center?.lat || null,
        lng: el.lon || el.center?.lon || null,
        sourceId: `${el.type}/${el.id}`,
        sourceUrl: `https://www.openstreetmap.org/${el.type}/${el.id}`,
        provider: "overpass",
        license: "ODbL",
      });
    }
    const payload = {
      ok: true,
      provider: "overpass",
      host,
      places,
      attribution: "© OpenStreetMap contributors",
    };
    writeCache(cityId, "overpass_restaurants.json", payload);
    return payload;
  }
  const local = loadLocalOsmDining(cityId, { limit });
  writeCache(cityId, "overpass_restaurants.json", local);
  return { ...local, liveOverpassOk: false };
}

function missingKey(providerId) {
  return {
    ok: false,
    skipped: true,
    provider: providerId,
    reason: "missing_credential",
    credentialEnv: OPEN_INTEL_PROVIDERS[providerId]?.credentialEnv || null,
  };
}

async function fetchGeoapifyCategory(cityId, { categories, category, cacheName, limit = 20 }) {
  if (!credentialPresent("GEOAPIFY_API_KEY")) return missingKey("geoapify");
  const cached = readCache(cityId, cacheName, 12 * 60 * 60 * 1000);
  if (cached?.places) return { ...cached, cacheHit: true };
  const dest = destOrThrow(cityId);
  const bbox = destinationBbox(dest, { radiusMiles: diningRadiusMiles(dest) });
  const key = readProviderSecret("GEOAPIFY_API_KEY");
  const meters = Math.round(diningRadiusMiles(dest) * 1609);
  const url =
    `https://api.geoapify.com/v2/places?categories=${encodeURIComponent(categories)}` +
    `&filter=circle:${bbox.hubLng},${bbox.hubLat},${meters}&limit=${limit}&apiKey=${encodeURIComponent(key)}`;
  const res = await openIntelFetch({ providerId: "geoapify", cityId, url, cost: 1 });
  if (!res.ok) return { ok: false, reason: res.reason, provider: "geoapify" };
  const places = (res.json?.features || [])
    .map((f) => f.properties || {})
    .filter((p) => p.name && !isNationalChain(p.name))
    .map((p) => ({
      name: p.name,
      website: p.website || p.contact?.website || null,
      lat: p.lat,
      lng: p.lon,
      address: p.formatted || null,
      sourceId: p.place_id,
      sourceUrl: p.datasource?.raw?.website || "https://www.geoapify.com/",
      provider: "geoapify",
      category,
      license: "Geoapify + OSM attribution",
    }));
  const payload = {
    ok: true,
    provider: "geoapify",
    places,
    attribution: "Powered by Geoapify; © OpenStreetMap contributors",
  };
  writeCache(cityId, cacheName, payload);
  return payload;
}

export async function fetchGeoapifyRestaurants(cityId) {
  return fetchGeoapifyCategory(cityId, {
    categories: "catering.restaurant",
    category: "restaurant",
    cacheName: "geoapify_restaurants.json",
  });
}

export async function fetchGeoapifyLodging(cityId) {
  return fetchGeoapifyCategory(cityId, {
    categories: "accommodation.hotel,accommodation.motel,accommodation.guest_house",
    category: "lodging",
    cacheName: "geoapify_lodging.json",
    limit: 16,
  });
}

export async function fetchGeoapifyAttractions(cityId) {
  return fetchGeoapifyCategory(cityId, {
    categories: "tourism.sights,tourism.attraction,entertainment.museum,leisure.park",
    category: "attraction",
    cacheName: "geoapify_attractions.json",
    limit: 16,
  });
}

export async function fetchBraveDiscoveryLeads(cityId) {
  if (!credentialPresent("BRAVE_SEARCH_API_KEY")) return missingKey("brave");
  if (!braveBillingAuthorized()) {
    return {
      ok: false,
      skipped: true,
      provider: "brave",
      reason: "founder_billing_authorization_required",
      persistResults: false,
    };
  }
  const dest = destOrThrow(cityId);
  const key = readProviderSecret("BRAVE_SEARCH_API_KEY");
  const q = encodeURIComponent(`best local restaurants in ${dest.city} ${dest.region || ""}`);
  const res = await openIntelFetch({
    providerId: "brave",
    cityId,
    url: `https://api.search.brave.com/res/v1/web/search?q=${q}&count=8`,
    headers: { "X-Subscription-Token": key, accept: "application/json" },
  });
  if (!res.ok) return { ok: false, reason: res.reason, provider: "brave" };
  // Transient only: titles/URLs for independent corroboration. Do not persist snippets.
  const leads = (res.json?.web?.results || []).slice(0, 8).map((r) => ({
    title: r.title,
    url: r.url,
  }));
  return {
    ok: true,
    provider: "brave",
    persistResults: false,
    transientLeads: leads,
    note: "Brave results are not stored. Independent public-page corroboration is required.",
  };
}

export async function fetchTicketmasterEvents(cityId) {
  if (!credentialPresent("TICKETMASTER_API_KEY")) return missingKey("ticketmaster");
  const dest = destOrThrow(cityId);
  const bbox = destinationBbox(dest, { radiusMiles: diningRadiusMiles(dest) });
  const key = readProviderSecret("TICKETMASTER_API_KEY");
  const url =
    `https://app.ticketmaster.com/discovery/v2/events.json?latlong=${bbox.hubLat},${bbox.hubLng}` +
    `&radius=${Math.round(diningRadiusMiles(dest))}&unit=miles&size=10&apikey=${encodeURIComponent(key)}`;
  const res = await openIntelFetch({ providerId: "ticketmaster", cityId, url });
  if (!res.ok) return { ok: false, reason: res.reason, provider: "ticketmaster" };
  const events = (res.json?._embedded?.events || []).map((e) => ({
    name: e.name,
    url: e.url,
    date: e.dates?.start?.localDate || null,
    venue: e._embedded?.venues?.[0]?.name || null,
  }));
  return { ok: true, provider: "ticketmaster", events, cacheHoursMax: 6 };
}

export async function fetchNpsParks(cityId) {
  if (!credentialPresent("NPS_API_KEY")) return missingKey("nps");
  const dest = destOrThrow(cityId);
  const STATE = {
    florida: "FL",
    nevada: "NV",
    "new york": "NY",
    michigan: "MI",
    wisconsin: "WI",
    "south carolina": "SC",
  };
  const region = String(dest.region || "").toLowerCase();
  const state = STATE[region] || (region.length === 2 ? region.toUpperCase() : "FL");
  const key = readProviderSecret("NPS_API_KEY");
  const res = await openIntelFetch({
    providerId: "nps",
    cityId,
    url: `https://developer.nps.gov/api/v1/parks?stateCode=${encodeURIComponent(state || "FL")}&limit=50`,
    headers: { "X-Api-Key": key },
  });
  if (!res.ok) return { ok: false, reason: res.reason, provider: "nps" };
  const parks = (res.json?.data || [])
    .map((p) => ({
      name: p.fullName,
      code: p.parkCode,
      url: p.url,
      lat: p.latitude != null ? Number(p.latitude) : null,
      lng: p.longitude != null ? Number(p.longitude) : null,
      provider: "nps",
      category: "attraction",
    }))
    .filter((p) => {
      if (!Number.isFinite(p.lat) || !Number.isFinite(p.lng)) return false;
      return coordinatesBelongToDestination(p.lat, p.lng, dest, { slackMiles: 15 });
    })
    .map((p) => ({
      ...p,
      miles: identityMilesBetween(dest.geo.hubLat, dest.geo.hubLng, p.lat, p.lng),
    }))
    .sort((a, b) => a.miles - b.miles)
    .slice(0, 12);
  return {
    ok: true,
    provider: "nps",
    parks,
    destinationBounded: true,
  };
}

const US_STATE = {
  florida: "FL",
  nevada: "NV",
  "new york": "NY",
  michigan: "MI",
  wisconsin: "WI",
  "south carolina": "SC",
};

function destStateCode(dest) {
  const region = String(dest?.region || "").toLowerCase();
  return US_STATE[region] || (region.length === 2 ? region.toUpperCase() : "FL");
}

function milesBetween(lat1, lng1, lat2, lng2) {
  const toRad = (n) => (Number(n) * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 3958.8 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function mapRidbAreas(rows) {
  return (rows || [])
    .filter((r) => r?.RecAreaName)
    .map((r) => ({
      name: r.RecAreaName,
      id: r.RecAreaID,
      lat: r.RecAreaLatitude ?? null,
      lng: r.RecAreaLongitude ?? null,
    }));
}

export async function fetchRidbNearby(cityId) {
  if (!credentialPresent("RIDB_API_KEY")) return missingKey("ridb");
  const dest = destOrThrow(cityId);
  const destRadius = Number(dest?.geo?.radiusMiles || 25);
  const geoRadius = Math.max(1, Math.min(25, destRadius));
  const bbox = destinationBbox(dest, { radiusMiles: destRadius });
  const key = readProviderSecret("RIDB_API_KEY");
  const res = await openIntelFetch({
    providerId: "ridb",
    cityId,
    url:
      `https://ridb.recreation.gov/api/v1/recareas?latitude=${bbox.hubLat}` +
      `&longitude=${bbox.hubLng}&radius=${geoRadius}&limit=10`,
    headers: { apikey: key },
  });
  if (!res.ok) return { ok: false, reason: res.reason, provider: "ridb" };
  let areas = mapRidbAreas(res.json?.RECDATA);
  let fallback = null;
  if (!areas.length) {
    const state = destStateCode(dest);
    const stateRes = await openIntelFetch({
      providerId: "ridb",
      cityId,
      url: `https://ridb.recreation.gov/api/v1/recareas?state=${encodeURIComponent(state)}&full=true&limit=50`,
      headers: { apikey: key },
    });
    if (stateRes.ok) {
      areas = mapRidbAreas(stateRes.json?.RECDATA)
        .filter((r) => Number.isFinite(Number(r.lat)) && Number.isFinite(Number(r.lng)))
        .map((r) => ({
          ...r,
          miles: milesBetween(bbox.hubLat, bbox.hubLng, Number(r.lat), Number(r.lng)),
        }))
        .filter((r) => r.miles <= destRadius)
        .sort((a, b) => a.miles - b.miles)
        .slice(0, 10);
      fallback = "state_distance_filter";
    }
  }
  return {
    ok: true,
    provider: "ridb",
    areas,
    fallback,
    attribution: "Data Source: Recreation.gov",
  };
}
