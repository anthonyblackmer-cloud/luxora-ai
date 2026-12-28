/**
 * Canonical destination identity.
 * City name alone is never enough. Match on destinationId, country, region,
 * and hub coordinates / radius from the durable registry.
 */
import { getDestination } from "./destination_registry_store.mjs";
import {
  containsWikiLanguageToken,
  isChromeCandidate,
  isNavigationChromeLabel,
  looksLikeStreetAddress,
} from "./candidate_quality.mjs";

const US_STATE_NAMES = {
  alabama: "AL",
  alaska: "AK",
  arizona: "AZ",
  arkansas: "AR",
  california: "CA",
  colorado: "CO",
  connecticut: "CT",
  delaware: "DE",
  florida: "FL",
  georgia: "GA",
  hawaii: "HI",
  idaho: "ID",
  illinois: "IL",
  indiana: "IN",
  iowa: "IA",
  kansas: "KS",
  kentucky: "KY",
  louisiana: "LA",
  maine: "ME",
  maryland: "MD",
  massachusetts: "MA",
  michigan: "MI",
  minnesota: "MN",
  mississippi: "MS",
  missouri: "MO",
  montana: "MT",
  nebraska: "NE",
  nevada: "NV",
  "new hampshire": "NH",
  "new jersey": "NJ",
  "new mexico": "NM",
  "new york": "NY",
  "north carolina": "NC",
  "north dakota": "ND",
  ohio: "OH",
  oklahoma: "OK",
  oregon: "OR",
  pennsylvania: "PA",
  "rhode island": "RI",
  "south carolina": "SC",
  "south dakota": "SD",
  tennessee: "TN",
  texas: "TX",
  utah: "UT",
  vermont: "VT",
  virginia: "VA",
  washington: "WA",
  "west virginia": "WV",
  wisconsin: "WI",
  wyoming: "WY",
};

const DEST_CONFLICTS = {
  naples: {
    whenRegion: /florida/i,
    reject: /\b(italy|italia|campania|vesuvius|naples italy|napoli)\b/i,
  },
  charleston: {
    whenRegion: /south carolina/i,
    reject: /\b(west virginia|charleston,? wv)\b/i,
  },
  paris: {
    whenRegion: /île-de-france|ile-de-france|france/i,
    reject: /\b(paris,? texas|paris tn|paris kentucky)\b/i,
  },
};

const NAMESAKE_DESTINATIONS = new Set(["naples", "charleston", "paris"]);

export function milesBetween(lat1, lng1, lat2, lng2) {
  const toRad = (n) => (Number(n) * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 3958.8 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function canonicalDestination(cityIdOrDest) {
  const raw =
    cityIdOrDest && typeof cityIdOrDest === "object"
      ? cityIdOrDest
      : getDestination(cityIdOrDest);
  if (!raw) return null;
  const destinationId = String(raw.destinationId || raw.cityId || "")
    .trim()
    .toLowerCase();
  if (!destinationId) return null;
  return {
    destinationId,
    city: raw.city || raw.cityName || destinationId,
    region: raw.region || "",
    country: raw.country || "",
    hubLat: Number(raw.geo?.hubLat ?? raw.hubLat),
    hubLng: Number(raw.geo?.hubLng ?? raw.hubLng),
    radiusMiles: Number(raw.geo?.radiusMiles ?? raw.radiusMiles ?? 25),
    timezone: raw.timezone || null,
  };
}

export function identityLabel(dest) {
  const d = canonicalDestination(dest);
  if (!d) return "";
  return [d.city, d.region, d.country].filter(Boolean).join(", ");
}

export function coordinatesBelongToDestination(
  lat,
  lng,
  dest,
  { slackMiles = 0 } = {},
) {
  const d = canonicalDestination(dest);
  if (!d) return false;
  if (!Number.isFinite(Number(lat)) || !Number.isFinite(Number(lng))) return false;
  if (!Number.isFinite(d.hubLat) || !Number.isFinite(d.hubLng)) return false;
  const radius = Math.max(1, d.radiusMiles + Number(slackMiles || 0));
  return milesBetween(d.hubLat, d.hubLng, Number(lat), Number(lng)) <= radius;
}

function mentionedUsStates(text) {
  const blob = String(text || "").toLowerCase();
  const hits = [];
  for (const [name, abbr] of Object.entries(US_STATE_NAMES)) {
    const nameRe = new RegExp(`\\b${name.replace(/\s+/g, "\\s+")}\\b`, "i");
    const abbrRe = new RegExp(`\\b${abbr}\\b`);
    if (nameRe.test(blob) || abbrRe.test(text || "")) hits.push(name);
  }
  return hits;
}

export function textConflictsWithDestination(text, dest) {
  const d = canonicalDestination(dest);
  if (!d) return true;
  const blob = String(text || "");
  if (!blob.trim()) return false;
  const conflict = DEST_CONFLICTS[d.destinationId];
  if (conflict && conflict.whenRegion.test(d.region) && conflict.reject.test(blob)) {
    return true;
  }
  if (
    /united states|usa|u\.s\./i.test(d.country) &&
    /\b(italy|italia|france|spain|germany|united kingdom)\b/i.test(blob) &&
    d.region &&
    !new RegExp(d.region.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").test(blob)
  ) {
    return true;
  }
  const destRegion = String(d.region || "").toLowerCase();
  const city = String(d.city || "").toLowerCase();
  const blobLc = blob.toLowerCase();
  if (destRegion && city && /united states|usa/i.test(d.country)) {
    const namesCity = blobLc.includes(city);
    const namesRegion = blobLc.includes(destRegion);
    if (namesCity && !namesRegion) {
      const states = mentionedUsStates(blob);
      if (states.length && !states.includes(destRegion)) return true;
    }
  }
  return false;
}

export function pageFitsDestination(html, dest) {
  const d = canonicalDestination(dest);
  if (!d) return false;
  const title = String(html || "").match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "";
  const body = String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .slice(0, 5000);
  const blob = `${title} ${body}`;
  if (!blob.trim()) return true;
  if (textConflictsWithDestination(blob, d)) return false;
  const destRegion = String(d.region || "").toLowerCase();
  const city = String(d.city || "").toLowerCase();
  if (destRegion && /united states|usa/i.test(d.country || "United States")) {
    const blobLc = blob.toLowerCase();
    const namesCity = city && blobLc.includes(city);
    const namesRegion = blobLc.includes(destRegion);
    const states = mentionedUsStates(blob);
    if (states.length && !namesCity && !namesRegion && !states.includes(destRegion)) {
      return false;
    }
  }
  const encyclopedia = /wikipedia|wikivoyage|wikidata/i.test(`${title} ${blob.slice(0, 400)}`);
  if (encyclopedia && NAMESAKE_DESTINATIONS.has(d.destinationId)) {
    const blobLc = blob.toLowerCase();
    const hasRegion = d.region && blobLc.includes(String(d.region).toLowerCase());
    const hasCountry = d.country && blobLc.includes(String(d.country).toLowerCase());
    if (!hasRegion && !hasCountry) return false;
  }
  return true;
}

export function geographyLabelEligible(label, dest) {
  const name = String(label || "").trim();
  if (!name || name.length < 3) return false;
  if (isChromeCandidate(name) || isNavigationChromeLabel(name)) return false;
  if (containsWikiLanguageToken(name)) return false;
  if (looksLikeStreetAddress(name)) return false;
  if (textConflictsWithDestination(name, dest)) return false;
  if (/^(pedro men|second spanish|henry flagler|orlando reeves|oversea railway)$/i.test(name))
    return false;
  return true;
}

export function leadFitsDestination(lead, dest, { slackMiles = 0 } = {}) {
  const d = canonicalDestination(dest);
  if (!d || !lead) return false;
  const blob = `${lead.name || ""} ${lead.address || ""} ${lead.area || ""}`;
  if (textConflictsWithDestination(blob, d)) return false;
  if (lead.lat != null && lead.lng != null) {
    return coordinatesBelongToDestination(lead.lat, lead.lng, d, { slackMiles });
  }
  const blobLc = blob.toLowerCase();
  if (NAMESAKE_DESTINATIONS.has(d.destinationId)) {
    const hasRegion = d.region && blobLc.includes(String(d.region).toLowerCase());
    const hasCountry = d.country && blobLc.includes(String(d.country).toLowerCase());
    return Boolean(hasRegion || hasCountry);
  }
  return true;
}
