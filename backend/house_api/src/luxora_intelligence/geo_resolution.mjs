/**
 * Autonomous geographic resolution for verified Intelligence discoveries.
 * Sources: verified_geo_anchors + Wikimedia coordinates API (public encyclopedia).
 * Never fabricates coordinates. Never bypasses robots/validation.
 */
import {
  lookupVerifiedGeoAnchor,
  VERIFIED_GEO_ANCHORS,
} from "./verified_geo_anchors.mjs";
import { upsertExperience, listExperiences } from "./knowledge_store.mjs";
import { isChromeCandidate } from "./candidate_quality.mjs";
import { destinationById, researchEligibleCityIds } from "./destination_registry.mjs";
import { coordinatesBelongToDestination } from "./destination_identity.mjs";
import { securePublicFetch } from "./secure_public_fetch.mjs";
import { extractJsonLdFacts } from "./research_freedom.mjs";

const WIKI_UA =
  "LuxoraIntelligenceGeo/1.0 (+https://luxoratravelapp.com; research; respectful)";

function normalizeNameKey(name) {
  return String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\b(the|a|an)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Stronger anchor lookup — strips articles, tries alias containment. */
export function resolveGeoAnchor(name, { cityId = null } = {}) {
  const direct = lookupVerifiedGeoAnchor(name, { cityId });
  if (direct) {
    return { ...direct, coordSource: "verified_geo_anchor", match: "exact" };
  }
  const key = normalizeNameKey(name);
  if (!key || key.length < 4) return null;

  // Exact after article strip
  for (const [anchorKey, hit] of Object.entries(VERIFIED_GEO_ANCHORS)) {
    const nk = normalizeNameKey(anchorKey);
    if (nk !== key) continue;
    if (cityId && hit.cityIds?.length && !hit.cityIds.includes(cityId)) continue;
    return { ...hit, coordSource: "verified_geo_anchor", match: "normalized" };
  }

  // Containment (prefer longest anchor key)
  let best = null;
  for (const [anchorKey, hit] of Object.entries(VERIFIED_GEO_ANCHORS)) {
    const nk = normalizeNameKey(anchorKey);
    if (nk.length < 5) continue;
    if (!(key.includes(nk) || nk.includes(key))) continue;
    if (cityId && hit.cityIds?.length && !hit.cityIds.includes(cityId)) continue;
    if (!best || nk.length > best._len) {
      best = { ...hit, coordSource: "verified_geo_anchor", match: "contains", _len: nk.length };
    }
  }
  if (best) {
    delete best._len;
    return best;
  }
  return null;
}

async function fetchWikipediaCoordinates(title) {
  const wikiTitle = String(title || "")
    .replace(/\s+/g, "_")
    .replace(/[^\w._()-]/g, "");
  if (!wikiTitle || wikiTitle.length < 3) {
    return { ok: false, reason: "invalid_title" };
  }
  const url =
    "https://en.wikipedia.org/w/api.php?" +
    new URLSearchParams({
      action: "query",
      prop: "coordinates",
      titles: wikiTitle.replace(/_/g, " "),
      format: "json",
      origin: "*",
    });
  try {
    const res = await securePublicFetch(url, { timeoutMs: 12000 });
    if (!res.ok) return { ok: false, reason: res.reason || `http_${res.status}` };
    const data = JSON.parse(res.text);
    const pages = data?.query?.pages || {};
    for (const page of Object.values(pages)) {
      if (page.missing != null) continue;
      const coords = page.coordinates?.[0];
      if (
        coords &&
        Number.isFinite(coords.lat) &&
        Number.isFinite(coords.lon)
      ) {
        return {
          ok: true,
          lat: coords.lat,
          lng: coords.lon,
          location: page.title || title,
          provenance: "Wikimedia coordinates API (public encyclopedia)",
          sourceUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent(
            String(page.title || wikiTitle).replace(/ /g, "_"),
          )}`,
          coordSource: "wikipedia_coordinates",
        };
      }
    }
    return { ok: false, reason: "no_coordinates_on_page" };
  } catch (e) {
    return {
      ok: false,
      reason:
        e?.name === "AbortError" ? "timeout" : `error:${e?.message || e}`,
    };
  }
}

function extractHtmlCoordinates(html) {
  const text = String(html || "");
  const patterns = [
    /[?&](?:center|q|ll)=(-?\d{1,2}\.\d+)(?:%2C|,)(-?\d{1,3}\.\d+)/i,
    /markers=[^"'&\s]*?(-?\d{1,2}\.\d+)(?:%2C|,)(-?\d{1,3}\.\d+)/i,
    /data-lat(?:itude)?=["'](-?\d{1,2}\.\d+)["'][^>]*data-l(?:ng|on|ongitude)=["'](-?\d{1,3}\.\d+)["']/i,
  ];
  for (const re of patterns) {
    const m = text.match(re);
    if (!m) continue;
    const lat = Number(m[1]);
    const lng = Number(m[2]);
    if (Number.isFinite(lat) && Number.isFinite(lng)) return { lat, lng };
  }
  return null;
}

function experienceHasCoords(exp) {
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
  return Number.isFinite(lat) && Number.isFinite(lng)
    ? { lat, lng }
    : null;
}

/**
 * Resolve coordinates for one verified experience. Persist onto profile when found.
 */
export async function resolveAndPersistExperienceGeo(exp, cityId) {
  if (!exp?.name || exp.rejected) {
    return { ok: false, reason: "invalid_or_rejected" };
  }
  // Short real place names (e.g. "Seaside") fail the generic chrome length check —
  // allow them when an anchor or wiki title can resolve.
  const anchorPre = resolveGeoAnchor(exp.name, { cityId });
  const clearlyChrome =
    isChromeCandidate(exp.name) &&
    !anchorPre &&
    String(exp.name || "").trim().length >= 8;
  const genericNonPlace =
    /^(family fun|current events|things to do|best of|latest news|breaking news)$/i.test(
      String(exp.name || "").trim(),
    );
  if (clearlyChrome || genericNonPlace) {
    if (exp.itineraryReady || exp.operationalFactsVerified) {
      upsertExperience(cityId, {
        ...exp,
        itineraryReady: false,
        operationalFactsVerified: false,
        status: "rejected",
        rejected: true,
        rejectReason: genericNonPlace
          ? "generic_non_place_label"
          : "chrome_or_non_place_name",
        confidence: "rejected_chrome",
        note: "Demoted — not a geographic place suitable for map overlay",
      });
    }
    return { ok: false, reason: "chrome_demoted", demoted: true };
  }

  const dest = destinationById(cityId);
  const existing = experienceHasCoords(exp);
  if (existing) {
    if (dest && !coordinatesBelongToDestination(existing.lat, existing.lng, dest, { slackMiles: 8 })) {
      return {
        ok: false,
        reason: "off_destination_coordinates",
        note: "Existing coordinates fall outside the canonical destination radius",
      };
    }
    return {
      ok: true,
      ...existing,
      coordSource: exp.geo?.coordSource || "experience_profile",
      alreadyHadCoords: true,
    };
  }

  const anchor = resolveGeoAnchor(exp.name, { cityId });
  let resolved = anchor
    ? {
        ok: true,
        lat: anchor.lat,
        lng: anchor.lng,
        location: anchor.location,
        provenance: anchor.provenance,
        sourceUrl: anchor.sourceUrl,
        coordSource: anchor.coordSource,
        match: anchor.match,
      }
    : null;

  if (!resolved) {
    const wiki = await fetchWikipediaCoordinates(exp.name);
    if (wiki.ok) resolved = wiki;
    else {
      // Try without leading "The "
      const alt = String(exp.name).replace(/^the\s+/i, "");
      if (alt !== exp.name) {
        const wiki2 = await fetchWikipediaCoordinates(alt);
        if (wiki2.ok) resolved = wiki2;
      }
    }
  }

  if (!resolved) {
    const urls = [
      exp.practical?.website,
      exp.discoverySourceUrl,
      ...((exp.evidence || []).map((e) => e.url) || []),
    ]
      .map((u) => String(u || "").trim())
      .filter(
        (u) =>
          /^https?:\/\//i.test(u) &&
          !/wikipedia\.org|wikivoyage\.org|wikidata\.org/i.test(u),
      );
    for (const website of [...new Set(urls)].slice(0, 4)) {
      const fetched = await securePublicFetch(website, { timeoutMs: 12000 });
      if (!fetched.ok) continue;
      const fact = extractJsonLdFacts(fetched.text).find(
        (row) => Number.isFinite(row.lat) && Number.isFinite(row.lng),
      );
      const htmlCoords = fact || extractHtmlCoordinates(fetched.text);
      if (!htmlCoords) continue;
      resolved = {
        ok: true,
        lat: htmlCoords.lat,
        lng: htmlCoords.lng,
        location: fact?.address || exp.name,
        provenance: fact
          ? "Operator JSON-LD coordinates"
          : "Operator page map coordinates",
        sourceUrl: website.split("?")[0],
        coordSource: fact ? "operator_jsonld" : "operator_page_map",
      };
      break;
    }
  }

  if (!resolved?.ok && !resolved?.lat) {
    return {
      ok: false,
      reason: "coordinates_unavailable",
      note: "Held for enrichment — not fabricated",
    };
  }

  if (
    dest &&
    !coordinatesBelongToDestination(resolved.lat, resolved.lng, dest, { slackMiles: 8 })
  ) {
    return {
      ok: false,
      reason: "off_destination_coordinates",
      note: "Resolved coordinates fall outside the canonical destination radius — not persisted",
    };
  }

  const nextGeo = {
    ...(exp.geo || {}),
    lat: resolved.lat,
    lng: resolved.lng,
    area: exp.geo?.area || resolved.location || exp.practical?.area || null,
    coordSource: resolved.coordSource,
    coordProvenance: resolved.provenance || null,
    coordSourceUrl: resolved.sourceUrl || null,
    resolvedAtUtc: new Date().toISOString(),
  };
  const profile = exp.profile
    ? {
        ...exp.profile,
        geo: {
          ...(exp.profile.geo || {}),
          lat: resolved.lat,
          lng: resolved.lng,
          area: nextGeo.area,
        },
      }
    : exp.profile;

  upsertExperience(cityId, {
    ...exp,
    geo: nextGeo,
    profile,
    latitude: resolved.lat,
    longitude: resolved.lng,
    geographicResolution: {
      ok: true,
      coordSource: resolved.coordSource,
      provenance: resolved.provenance || null,
      sourceUrl: resolved.sourceUrl || null,
      atUtc: new Date().toISOString(),
    },
  });

  return {
    ok: true,
    lat: resolved.lat,
    lng: resolved.lng,
    coordSource: resolved.coordSource,
    persisted: true,
  };
}

/**
 * Resolve geo for all itinerary-ready / verified experiences missing coordinates.
 */
export async function resolveMissingGeoForEligibleCities({
  cityIds = null,
  limitPerCity = 40,
} = {}) {
  const cities = cityIds || researchEligibleCityIds();
  const report = {
    schema: "luxora_geo_resolution_cycle_v1",
    atUtc: new Date().toISOString(),
    cities: {},
    resolvedN: 0,
    alreadyHadN: 0,
    failedN: 0,
    demotedN: 0,
  };

  for (const cityId of cities) {
    const rows = listExperiences(cityId).filter(
      (e) =>
        !e.rejected &&
        (e.itineraryReady === true || e.operationalFactsVerified === true),
    );
    const cityResult = {
      attempted: 0,
      resolved: [],
      failed: [],
      demoted: [],
      alreadyHad: 0,
    };
    let n = 0;
    for (const exp of rows) {
      if (n >= limitPerCity) break;
      cityResult.attempted += 1;
      n += 1;
      const r = await resolveAndPersistExperienceGeo(exp, cityId);
      if (r.demoted) {
        cityResult.demoted.push({ id: exp.id, name: exp.name });
        report.demotedN += 1;
      } else if (r.alreadyHadCoords) {
        cityResult.alreadyHad += 1;
        report.alreadyHadN += 1;
      } else if (r.ok) {
        cityResult.resolved.push({
          id: exp.id,
          name: exp.name,
          lat: r.lat,
          lng: r.lng,
          coordSource: r.coordSource,
        });
        report.resolvedN += 1;
      } else {
        cityResult.failed.push({
          id: exp.id,
          name: exp.name,
          reason: r.reason,
        });
        report.failedN += 1;
      }
      // Polite pacing for Wikipedia
      await new Promise((res) => setTimeout(res, 350));
    }
    report.cities[cityId] = cityResult;
  }
  return report;
}
