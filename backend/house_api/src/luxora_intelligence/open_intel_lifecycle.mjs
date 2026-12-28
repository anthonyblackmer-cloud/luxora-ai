/**
 * Open-intelligence lifecycle:
 * destination subset → provenance leads → dedupe → corroboration → verified publish.
 * Open data never becomes a recommendation without factual verification.
 */
import fs from "node:fs";
import path from "node:path";
import { destinationById } from "./destination_registry.mjs";
import { leadFitsDestination } from "./destination_identity.mjs";
import { diningRadiusMiles } from "./open_intel_geo.mjs";
import { listExperiences, upsertExperience, writeJson, INTELLIGENCE_ROOT } from "./knowledge_store.mjs";
import { isInCuratedCatalog, resolveCatalogPlace } from "./catalog_index.mjs";
import { isChromeCandidate, looksLikePlaceName } from "./candidate_quality.mjs";
import { classifyExperienceCategory } from "./experience_category.mjs";
import { corroborateDiscoveredCandidate } from "./research_freedom.mjs";
import { securePublicFetch } from "./secure_public_fetch.mjs";
import { cachedPublicFetch } from "./source_cache.mjs";
import { persistPlacesOverlayAsync } from "./knowledge_bridge.mjs";
import { credentialStatus } from "./open_intel_credentials.mjs";
import { usageSnapshot } from "./open_intel_budget.mjs";
import {
  OPEN_INTEL_AUTH,
  OPEN_INTEL_PROVIDERS,
  registrationChecklist,
  keylessProviderIds,
} from "./open_intel_registry.mjs";
import {
  fetchNwsSnapshot,
  fetchWikidataRestaurants,
  fetchWikidataLodgingAndAttractions,
  fetchOvertureRestaurants,
  fetchOverpassRestaurants,
  fetchGeoapifyRestaurants,
  fetchGeoapifyLodging,
  fetchGeoapifyAttractions,
  fetchBraveDiscoveryLeads,
  fetchTicketmasterEvents,
  fetchNpsParks,
  fetchRidbNearby,
  isNationalChain,
} from "./open_intel_adapters.mjs";

function normName(name) {
  return String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function slugId(name) {
  return String(name || "place")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 64);
}

function existingByName(cityId) {
  const map = new Map();
  for (const e of listExperiences(cityId)) {
    map.set(normName(e.name), e);
  }
  return map;
}

function mergeLeads(groups) {
  const byName = new Map();
  for (const group of groups) {
    for (const lead of group || []) {
      const key = normName(lead.name);
      if (!key) continue;
      const prev = byName.get(key);
      if (!prev) {
        byName.set(key, {
          ...lead,
          providers: [lead.provider],
          websites: lead.website ? [lead.website] : [],
        });
        continue;
      }
      if (lead.provider && !prev.providers.includes(lead.provider)) {
        prev.providers.push(lead.provider);
      }
      if (lead.website && !prev.websites.includes(lead.website)) {
        prev.websites.push(lead.website);
      }
      if (!prev.website && lead.website) prev.website = lead.website;
      if (prev.lat == null && lead.lat != null) {
        prev.lat = lead.lat;
        prev.lng = lead.lng;
      }
      if (lead.category === "lodging" && prev.category !== "restaurant") {
        prev.category = "lodging";
      }
    }
  }
  return [...byName.values()];
}

const ORDERING_HOST_RE =
  /toasttab\.com|doordash\.com|ubereats\.com|grubhub\.com|order\.online|chownow\.com/i;

function corroborationPriority(exp) {
  const website = String(exp?.practical?.website || exp?.discoverySourceUrl || "");
  let score = 0;
  if ((exp?.provenance?.providers || []).includes("wikidata")) score += 4;
  if (website && !ORDERING_HOST_RE.test(website)) score += 3;
  if (website) score += 1;
  return score;
}

function leadEligible(lead, cityId) {
  const name = String(lead?.name || "").trim();
  if (!name || isChromeCandidate(name) || !looksLikePlaceName(name)) return false;
  if (isNationalChain(name)) return false;
  if (isInCuratedCatalog(name)) return false;
  const dest = destinationById(cityId);
  const slack = lead?.category && lead.category !== "restaurant" ? 15 : 0;
  if (dest && !leadFitsDestination(lead, dest, { slackMiles: slack })) return false;
  if (
    dest &&
    lead?.category === "restaurant" &&
    lead.lat != null &&
    lead.lng != null
  ) {
    const diningRadius = diningRadiusMiles(dest);
    if (!leadFitsDestination(lead, { ...dest, geo: { ...dest.geo, radiusMiles: diningRadius } })) {
      return false;
    }
  }
  return true;
}

export function openIntelStatus() {
  return {
    schema: "luxora_open_intel_status_v1",
    authorization: OPEN_INTEL_AUTH,
    keyless: keylessProviderIds(),
    credentials: credentialStatus(),
    usage: usageSnapshot(),
    registration: registrationChecklist(),
    providers: Object.fromEntries(
      Object.entries(OPEN_INTEL_PROVIDERS).map(([id, p]) => [
        id,
        {
          name: p.name,
          keyless: p.keyless,
          commercialUse: p.commercialUse,
          freeAllowance: p.freeAllowance,
          billingRisk: p.billingRisk,
        },
      ]),
    ),
    secretsRedacted: true,
  };
}

export async function refreshOpenIntelForCity(
  cityId = "orlando",
  { force = false, corroborateLimit = 5, skipLeadDiscovery = false } = {},
) {
  const dest = destinationById(cityId);
  if (!dest) return { ok: false, reason: "unknown_destination" };
  const stampPath = path.join(INTELLIGENCE_ROOT, "open_data", cityId, "last_refresh.json");
  if (!force && fs.existsSync(stampPath)) {
    try {
      const prev = JSON.parse(fs.readFileSync(stampPath, "utf8"));
      if (Date.now() - Date.parse(prev.atUtc || 0) < 6 * 60 * 60 * 1000) {
        return { ...prev, skipped: true, reason: "fresh_enough" };
      }
    } catch {
      /* refresh */
    }
  }

  const nws = await fetchNwsSnapshot(cityId).catch((e) => ({
    ok: false,
    reason: e instanceof Error ? e.message : String(e),
  }));
  const overture = await fetchOvertureRestaurants(cityId).catch((e) => ({
    ok: false,
    reason: e instanceof Error ? e.message : String(e),
  }));
  const wikidata = await fetchWikidataRestaurants(cityId).catch((e) => ({
    ok: false,
    reason: e instanceof Error ? e.message : String(e),
  }));
  const osm = await fetchOverpassRestaurants(cityId).catch((e) => ({
    ok: false,
    reason: e instanceof Error ? e.message : String(e),
  }));
  const geoapify = await fetchGeoapifyRestaurants(cityId).catch((e) => ({
    ok: false,
    reason: e instanceof Error ? e.message : String(e),
  }));
  const geoapifyLodging = await fetchGeoapifyLodging(cityId).catch((e) => ({
    ok: false,
    reason: e instanceof Error ? e.message : String(e),
  }));
  const geoapifyAttractions = await fetchGeoapifyAttractions(cityId).catch((e) => ({
    ok: false,
    reason: e instanceof Error ? e.message : String(e),
  }));
  const wikidataPlaces = await fetchWikidataLodgingAndAttractions(cityId).catch((e) => ({
    ok: false,
    reason: e instanceof Error ? e.message : String(e),
  }));
  const brave = await fetchBraveDiscoveryLeads(cityId).catch((e) => ({
    ok: false,
    reason: e instanceof Error ? e.message : String(e),
  }));
  const ticketmaster = await fetchTicketmasterEvents(cityId).catch((e) => ({
    ok: false,
    reason: e instanceof Error ? e.message : String(e),
  }));
  const nps = await fetchNpsParks(cityId).catch((e) => ({
    ok: false,
    reason: e instanceof Error ? e.message : String(e),
  }));
  const ridb = await fetchRidbNearby(cityId).catch((e) => ({
    ok: false,
    reason: e instanceof Error ? e.message : String(e),
  }));

  const npsLeads = (nps?.parks || []).map((p) => ({
    name: p.name,
    lat: p.lat,
    lng: p.lng,
    website: p.url || null,
    sourceUrl: p.url || null,
    provider: "nps",
    category: "attraction",
    license: "US public domain",
  }));
  const ridbLeads = (ridb?.areas || []).map((p) => ({
    name: p.name,
    lat: p.lat,
    lng: p.lng,
    website: null,
    sourceUrl: p.id ? `https://www.recreation.gov/gateways/${p.id}` : null,
    provider: "ridb",
    category: "recreation",
    license: "Recreation.gov / RIDB",
    sourceId: p.id || null,
  }));
  const merged = mergeLeads([
    wikidata.places,
    overture.places,
    osm.places,
    geoapify.places,
    geoapifyLodging.places,
    geoapifyAttractions.places,
    wikidataPlaces.places,
    npsLeads,
    ridbLeads,
  ])
    .map((lead) => {
      const catalog = resolveCatalogPlace(lead.name);
      if (!lead.website && catalog?.website) lead.website = catalog.website;
      if (catalog?.id && String(catalog.id).startsWith("osm-")) {
        const osmPath = String(catalog.id).replace(/^osm-/, "").replace("-", "/");
        lead.osmUrl = `https://www.openstreetmap.org/${osmPath}`;
      }
      return lead;
    })
    .filter((lead) => leadEligible(lead, cityId))
    .sort((a, b) => {
      const aLead = a.category && a.category !== "restaurant" ? 1 : 0;
      const bLead = b.category && b.category !== "restaurant" ? 1 : 0;
      if (aLead !== bLead) return bLead - aLead;
      return Number(Boolean(b.website)) - Number(Boolean(a.website));
    });

  const existing = existingByName(cityId);
  const diningAwaiting = listExperiences(cityId).filter(
    (e) =>
      !e.rejected &&
      !e.itineraryReady &&
      /restaurant|dining/.test(`${e.category || ""} ${e.name || ""}`),
  ).length;
  const upserted = [];
  const leadBatch = skipLeadDiscovery ? [] : merged.slice(0, 60);
  for (const lead of leadBatch) {
    const prev = existing.get(normName(lead.name));
    if (prev?.itineraryReady || prev?.operationalFactsVerified || prev?.rejected) continue;
    const isDining = !lead.category || lead.category === "restaurant";
    // Convert existing dining backlog before accumulating more restaurant leads.
    if (isDining && diningAwaiting >= 40 && !prev) continue;
    const draft = {
      ...(prev || {}),
      id: prev?.id || slugId(lead.name),
      name: lead.name,
      category: classifyExperienceCategory({
        name: lead.name,
        category: lead.category || "restaurant",
        website: lead.website || "",
        lodgingLead: lead.category === "lodging",
      }),
      status: "awaiting_corroboration",
      itineraryReady: false,
      operationalFactsVerified: false,
      outsideExistingCatalog: true,
      discoveryOrigin: "open_intelligence",
      sourceKind: "open_data_lead",
      discoverySourceUrl: lead.website || lead.osmUrl || lead.sourceUrl || null,
      geo: {
        lat: lead.lat ?? prev?.geo?.lat ?? null,
        lng: lead.lng ?? prev?.geo?.lng ?? null,
        area: lead.address || dest.city,
      },
      practical: {
        ...(prev?.practical || {}),
        website: lead.website || prev?.practical?.website || null,
        osmUrl: lead.osmUrl || prev?.practical?.osmUrl || null,
        hoursVerified: false,
        pricesVerified: false,
      },
      provenance: {
        providers: lead.providers,
        sourceIds: lead.sourceId ? [lead.sourceId] : [],
        licenses: lead.license ? [lead.license] : [],
        discoveredAsLeadOnly: true,
        autoVerifiedFromOpenData: false,
      },
      note: "Open-data discovery lead. Not recommendation-ready until independently corroborated.",
    };
    const unchanged =
      prev &&
      prev.name === draft.name &&
      prev.status === draft.status &&
      (prev.practical?.website || null) === (draft.practical?.website || null) &&
      Number(prev.geo?.lat) === Number(draft.geo?.lat) &&
      Number(prev.geo?.lng) === Number(draft.geo?.lng);
    if (unchanged) continue;
    const row = upsertExperience(cityId, draft);
    upserted.push(row.name);
  }

  const pending = listExperiences(cityId)
    .filter(
      (e) =>
        e.discoveryOrigin === "open_intelligence" &&
        !e.rejected &&
        !e.itineraryReady &&
        (e.practical?.website || e.discoverySourceUrl),
    )
    .sort((a, b) => {
      const rank = (e) => {
        const blob = `${e.category || ""} ${e.name || ""}`;
        let score = corroborationPriority(e);
        if (/lodging|hotel|inn|resort|attraction|recreation|historic|park/.test(blob)) {
          score += 6;
        }
        return score;
      };
      return rank(b) - rank(a);
    })
    .slice(0, corroborateLimit);

  const corroborated = [];
  const listingUrls =
    cityId === "orlando"
      ? [
          "https://www.visitorlando.com/things-to-do/eat-drink/restaurants/",
          "https://www.visitorlando.com/things-to-do/food-dining/restaurant-row/",
        ]
      : [];
  for (const cand of pending) {
    const extraUrls = [];
    if (cand.practical?.website && !ORDERING_HOST_RE.test(cand.practical.website)) {
      extraUrls.push(cand.practical.website);
    }
    const catalog = resolveCatalogPlace(cand.name);
    if (catalog?.website && !ORDERING_HOST_RE.test(catalog.website)) {
      extraUrls.push(catalog.website);
    }
    if (
      cand.discoverySourceUrl &&
      !/openstreetmap\.org/i.test(cand.discoverySourceUrl) &&
      !ORDERING_HOST_RE.test(cand.discoverySourceUrl)
    ) {
      extraUrls.push(cand.discoverySourceUrl);
    }
    extraUrls.push(...listingUrls);
    const assessed = await corroborateDiscoveredCandidate({
      candidate: cand,
      cityName: dest.city || cityId,
      cityId,
      dest,
      fetchedPages: [],
      fetchText: async (url) =>
        cachedPublicFetch(url, (freshUrl) => securePublicFetch(freshUrl), {
          cityId,
          kind: "open_intel_corroboration",
        }),
      extraUrls: [...new Set(extraUrls)].slice(0, 4),
      maxFetches: 4,
    });
    upsertExperience(cityId, assessed);
    corroborated.push({
      name: assessed.name,
      ready: assessed.itineraryReady === true,
      status: assessed.status,
      rejectReason: assessed.rejectReason || null,
    });
  }

  let overlay = null;
  try {
    overlay = await persistPlacesOverlayAsync();
  } catch {
    overlay = null;
  }

  const weatherPath = path.join(INTELLIGENCE_ROOT, "open_data", cityId, "weather_context.json");
  if (nws?.ok) {
    writeJson(weatherPath, {
      schema: "luxora_open_intel_weather_v1",
      cityId,
      ...nws,
      customerFacingUse: "context_only_until_requested",
    });
  }

  const result = {
    ok: true,
    schema: "luxora_open_intel_refresh_v1",
    atUtc: new Date().toISOString(),
    cityId,
    authorization: OPEN_INTEL_AUTH,
    additionalSpending: false,
    globalDownload: false,
    sources: {
      nws: { ok: nws?.ok === true, periods: nws?.periods?.length || 0 },
      overture: { ok: overture?.ok === true, n: overture?.places?.length || 0, cacheHit: overture?.cacheHit === true },
      wikidata: { ok: wikidata?.ok === true, n: wikidata?.places?.length || 0 },
      osm: {
        ok: osm?.ok === true,
        n: osm?.places?.length || 0,
        liveOverpassOk: osm?.liveOverpassOk !== false && osm?.provider === "overpass",
        provider: osm?.provider || null,
      },
      geoapify: { ok: geoapify?.ok === true, skipped: geoapify?.skipped === true, reason: geoapify?.reason || null },
      geoapifyLodging: { ok: geoapifyLodging?.ok === true, n: geoapifyLodging?.places?.length || 0 },
      geoapifyAttractions: { ok: geoapifyAttractions?.ok === true, n: geoapifyAttractions?.places?.length || 0 },
      wikidataLodgingAttractions: { ok: wikidataPlaces?.ok === true, n: wikidataPlaces?.places?.length || 0 },
      brave: {
        ok: brave?.ok === true,
        skipped: brave?.skipped === true,
        reason: brave?.reason || null,
        persistResults: false,
      },
      ticketmaster: { ok: ticketmaster?.ok === true, skipped: ticketmaster?.skipped === true },
      nps: { ok: nps?.ok === true, skipped: nps?.skipped === true },
      ridb: { ok: ridb?.ok === true, skipped: ridb?.skipped === true },
    },
    mergedLeadsN: merged.length,
    skipLeadDiscovery,
    upsertedN: upserted.length,
    upserted: upserted.slice(0, 20),
    corroborated,
    newlyReady: corroborated.filter((c) => c.ready).map((c) => c.name),
    overlayPlaceCount: overlay?.overlay?.placeCount ?? null,
    verificationRequired: true,
  };
  writeJson(stampPath, result);
  return result;
}
