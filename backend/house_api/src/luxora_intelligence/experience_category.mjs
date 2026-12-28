/**
 * Destination-neutral entity classification.
 * Lodging must not remain an attraction because a lead source used the wrong bucket.
 * Dining names such as "Inn and Cafe" stay dining.
 */
import fs from "node:fs";
import path from "node:path";
import {
  intelligenceRoot,
  listExperiences,
  upsertExperience,
} from "./knowledge_store.mjs";
import { researchEligibleCityIds } from "./destination_registry.mjs";
import { isChromeCandidate, looksLikePlaceName } from "./candidate_quality.mjs";
import {
  isBrandHomepageUrl,
  isEditorialOrListingUrl,
  isGenericBrandHubUrl,
  isGenericChainVenueName,
  isNationalDiningChain,
} from "./verification_policy.mjs";
import { readCachedSource } from "./source_cache.mjs";

const DINING_NAME_RE =
  /\b(restaurants?|cafe|café|bistro|grill|kitchen|bakery|diner|deli|tavern|steakhouse|pizzeria|pizza|pub|eatery|foods?|tap inn|inn and cafe|inn & cafe|inn and grill)\b/i;
const LODGING_NAME_RE =
  /\b(hotel|hotels|motel|motels|hostel|hostels|resort|resorts|suites|lodge|lodges|lodging|accommodation|accommodations|bed and breakfast|b&b)\b/i;
const LODGING_BRAND_RE =
  /\b(marriott|hilton|hyatt|westin|sheraton|renaissance|courtyard|fairfield|springhill|residence inn|towneplace|aloft|moxy|ritz[- ]carlton|four seasons|kimpton|omni|loews|fairmont|doubletree|embassy suites|homewood|hampton inn|holiday inn|best western|radisson|wyndham|la quinta|quality inn|comfort inn|woodspring|candlewood|staybridge)\b/i;
const INN_NAME_RE = /\binn\b/i;
const LODGING_EVIDENCE_RE =
  /\b(boutique hotel|luxury hotel|hotel rooms?|hotel suites?|guest rooms?|book a room|our rooms|check[- ]in|accommodations?|places to stay|lodging)\b/i;
const DINING_EVIDENCE_RE =
  /\b(restaurant|taproom|bar and grill|menu|dinner|lunch|breakfast served)\b/i;
const MUSEUM_RE = /\b(museum|gallery)\b/i;
const PARK_RE = /\b(park|trail|refuge|seashore|garden|beach|wildlife)\b/i;

function jsonLdBlob(jsonLd = []) {
  return (Array.isArray(jsonLd) ? jsonLd : [])
    .map((row) => {
      const type = row?.type || row?.["@type"] || "";
      const typeText = Array.isArray(type) ? type.join(" ") : String(type);
      return `${typeText} ${row?.name || ""}`;
    })
    .join(" ");
}

function pageTitle(html) {
  return String(html || "").match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "";
}

export function extractJsonLdFactsFromHtml(html) {
  const facts = [];
  const re = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(String(html || "")))) {
    try {
      const parsed = JSON.parse(m[1]);
      const rows = Array.isArray(parsed) ? parsed : parsed["@graph"] || [parsed];
      for (const row of rows) {
        if (!row || typeof row !== "object") continue;
        facts.push({
          type: row["@type"] || row.type || "",
          name: row.name || null,
        });
      }
    } catch {
      /* untrusted page — ignore invalid JSON-LD */
    }
  }
  return facts;
}

export function officialEvidenceText({ html = "", jsonLd = [], website = "" } = {}) {
  const title = pageTitle(html);
  return `${title} ${jsonLdBlob(jsonLd)} ${website} ${String(html || "").slice(0, 2500)}`;
}

export function classifyExperienceCategory({
  name = "",
  category = "",
  sourceKind = "",
  jsonLd = [],
  html = "",
  website = "",
  lodgingLead = false,
} = {}) {
  const title = String(name || "");
  const stored = String(category || "").toLowerCase();
  const diningName = DINING_NAME_RE.test(title);
  const lodgingBrand =
    LODGING_BRAND_RE.test(title) &&
    !diningName &&
    stored !== "restaurant" &&
    stored !== "dining";
  const lodgingName =
    LODGING_NAME_RE.test(title) ||
    lodgingBrand ||
    (INN_NAME_RE.test(title) && !diningName);
  const jsonBlob = jsonLdBlob(jsonLd).toLowerCase();
  const lodgingJson =
    /hotel|lodgingbusiness|motel|bedandbreakfast|resort/.test(jsonBlob);
  const diningJson = /restaurant|foodestablishment|cafe|bakery|barorpub/.test(jsonBlob);
  const titleEvidence = `${pageTitle(html)} ${website}`;
  const lodgingEvidence =
    lodgingLead ||
    lodgingJson ||
    /\bhotel\b/i.test(titleEvidence) ||
    /\/the-hotel\b/i.test(website) ||
    (/\/hotels?\//i.test(website) && !/\/dining\b/i.test(website) && !diningName) ||
    (LODGING_EVIDENCE_RE.test(titleEvidence) && !diningName);
  const diningEvidence =
    diningJson ||
    /\/dining\b/i.test(website) ||
    (DINING_EVIDENCE_RE.test(titleEvidence) && (diningName || stored === "restaurant" || stored === "dining"));

  if (diningName || diningEvidence) {
    if (!(lodgingName && lodgingEvidence && !diningName)) return "restaurant";
  }
  if (lodgingName || lodgingEvidence) {
    return "lodging";
  }
  if (stored === "restaurant" || stored === "dining") return "restaurant";
  if ((stored === "lodging" || stored === "hotel") && (lodgingName || lodgingEvidence)) {
    return "lodging";
  }
  if (MUSEUM_RE.test(title) || stored === "museum_culture") return "museum_culture";
  if (PARK_RE.test(title) || /park|trail|recreation|springs/.test(stored)) {
    return stored && stored !== "attraction" && stored !== "discovery_candidate"
      ? stored
      : "springs_parks_trails";
  }
  if (stored && stored !== "discovery_candidate" && stored !== "attraction") return stored;
  if (/museum/.test(`${sourceKind} ${stored}`)) return "museum_culture";
  if (/park|trail|garden|beach|spring/.test(`${title} ${sourceKind}`)) {
    return "springs_parks_trails";
  }
  if (/market/.test(title)) return "farmers_market";
  if (stored === "attraction") return "attraction";
  return stored || "discovery_candidate";
}

function lodgingLeadNames(cityId) {
  const names = new Set();
  try {
    const fp = path.join(intelligenceRoot(), "open_data", cityId, "geoapify_lodging.json");
    if (!fs.existsSync(fp)) return names;
    const doc = JSON.parse(fs.readFileSync(fp, "utf8"));
    for (const row of doc.places || []) {
      if (row?.name) names.add(String(row.name).toLowerCase());
    }
  } catch {
    /* cache optional */
  }
  return names;
}

function hostOf(url) {
  try {
    return new URL(String(url || "")).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

function venueSlug(name) {
  return String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

export function urlLooksLikeOfficialVenueEvidence(url, exp = {}) {
  const host = hostOf(url);
  if (!host) return false;
  const officialHosts = [exp?.practical?.website, exp?.discoverySourceUrl]
    .map(hostOf)
    .filter(Boolean);
  if (officialHosts.some((official) => host === official || host.endsWith(`.${official}`))) {
    return true;
  }
  const slug = venueSlug(exp?.name);
  const hostSlug = host.replace(/[^a-z0-9]+/g, "");
  if (slug.length >= 6 && hostSlug.includes(slug.slice(0, Math.min(slug.length, 12)))) {
    return true;
  }
  return false;
}

function candidateEvidenceUrls(exp) {
  const urls = [];
  const push = (url) => {
    const value = String(url || "").trim();
    if (value && urlLooksLikeOfficialVenueEvidence(value, exp)) urls.push(value);
  };
  push(exp?.practical?.website);
  push(exp?.discoverySourceUrl);
  if (exp?.practical?.website) {
    push(`${String(exp.practical.website).replace(/\/$/, "")}/`);
  }
  for (const row of Array.isArray(exp?.evidence) ? exp.evidence : []) {
    push(row?.url);
    push(row?.primaryUrl);
  }
  return [...new Set(urls)];
}

function cachedOfficialEvidence(exp) {
  const htmlParts = [];
  const jsonLd = [];
  let website = exp?.practical?.website || exp?.discoverySourceUrl || "";
  for (const url of candidateEvidenceUrls(exp)) {
    const cached = readCachedSource(url, { ttlMs: 7 * 24 * 60 * 60 * 1000 });
    if (!cached?.text) continue;
    htmlParts.push(cached.text);
    jsonLd.push(...extractJsonLdFactsFromHtml(cached.text));
    if (/hotel|lodging|restaurant|menu|suites/i.test(pageTitle(cached.text))) {
      website = cached.finalUrl || url;
    } else if (!website) {
      website = cached.finalUrl || url;
    }
  }
  return {
    html: htmlParts.join("\n"),
    jsonLd,
    website,
  };
}

export function classifyExperienceRecord(cityId, exp = {}) {
  const cached = cachedOfficialEvidence(exp);
  const lodgingLead = lodgingLeadNames(cityId).has(String(exp.name || "").toLowerCase());
  const stored = String(exp.category || "").toLowerCase();
  const prior = String(exp.categoryCorrectedFrom || "").toLowerCase();
  const seedCategory =
    (stored === "lodging" || stored === "hotel") &&
    (prior === "restaurant" || prior === "dining")
      ? prior
      : exp.category;
  return classifyExperienceCategory({
    name: exp.name,
    category: seedCategory,
    sourceKind: exp.sourceKind || exp.category,
    jsonLd: cached.jsonLd,
    html: cached.html,
    website: cached.website,
    lodgingLead,
  });
}

function rewriteOperatingNote(note, category) {
  const text = String(note || "");
  if (!text || !category) return text;
  return text.replace(
    /Verified as an operating [a-z0-9_]+/i,
    `Verified as an operating ${category}`,
  );
}

export function recategorizeExperience(cityId, exp) {
  if (!exp) return { changed: false, rejected: false, restored: false, exp };
  const name = exp.name || "";
  const primaryUrl =
    [...(Array.isArray(exp.evidence) ? exp.evidence : [])]
      .reverse()
      .find((row) => row?.kind === "discovered_candidate_corroboration")?.primaryUrl ||
    exp.practical?.website ||
    exp.discoverySourceUrl;
  const verifiedNow =
    exp.itineraryReady === true || exp.operationalFactsVerified === true;
  const genericBrand =
    isGenericChainVenueName(name) ||
    isGenericBrandHubUrl(exp.practical?.website || exp.discoverySourceUrl, name) ||
    isGenericBrandHubUrl(primaryUrl, name) ||
    (verifiedNow &&
      (isEditorialOrListingUrl(primaryUrl) ||
        (isNationalDiningChain(name) && isBrandHomepageUrl(primaryUrl))));
  if (isChromeCandidate(name) || genericBrand) {
    if (
      exp.rejected &&
      (exp.rejectReason === "chrome_or_non_place_heading" ||
        exp.rejectReason === "generic_brand_or_non_venue")
    ) {
      return { changed: false, rejected: true, restored: false, exp };
    }
    const next = {
      ...exp,
      rejected: true,
      status: "rejected",
      confidence: "rejected",
      rejectReason: genericBrand
        ? "generic_brand_or_non_venue"
        : "chrome_or_non_place_heading",
      itineraryReady: false,
      operationalFactsVerified: false,
      recommendable: false,
      retainedHistorically: true,
      note: genericBrand
        ? "Rejected generic brand or non-venue heading — retained historically"
        : "Rejected nav/chrome candidate — not an experience",
    };
    upsertExperience(cityId, next);
    return {
      changed: true,
      rejected: true,
      restored: false,
      exp: next,
      from: exp.category,
      to: exp.category,
    };
  }

  let working = exp;
  let restored = false;
  const recentLooksLikeReject =
    exp.rejected &&
    exp.rejectReason === "chrome_or_non_place_heading" &&
    looksLikePlaceName(name) &&
    Date.parse(exp.updatedAtUtc || 0) >= Date.parse("2026-12-16T05:32:00.000Z");
  if (recentLooksLikeReject) {
    working = {
      ...exp,
      rejected: false,
      rejectReason: null,
      status: exp.itineraryReady === true ? "itinerary_ready" : "awaiting_corroboration",
      confidence:
        exp.itineraryReady === true ? "itinerary_ready" : "awaiting_corroboration",
      lifecycle: exp.itineraryReady === true ? "itinerary_eligible" : "discovered",
      retainedHistorically: false,
      note: /Rejected nav\/chrome/i.test(String(exp.note || ""))
        ? `Awaiting independent corroboration for ${name}. Wikipedia coverage is not required.`
        : exp.note,
    };
    restored = true;
  } else if (exp.rejected) {
    return { changed: false, rejected: true, restored: false, exp };
  }

  const verified =
    working.itineraryReady === true || working.operationalFactsVerified === true;
  if (!verified && !looksLikePlaceName(name)) {
    const next = {
      ...working,
      rejected: true,
      status: "rejected",
      confidence: "rejected",
      rejectReason: "chrome_or_non_place_heading",
      itineraryReady: false,
      operationalFactsVerified: false,
      recommendable: false,
      retainedHistorically: true,
      note: "Rejected nav/chrome candidate — not an experience",
    };
    upsertExperience(cityId, next);
    return {
      changed: true,
      rejected: true,
      restored: false,
      exp: next,
      from: working.category,
      to: working.category,
    };
  }

  const nextCategory = classifyExperienceRecord(cityId, working);
  const nextNote = rewriteOperatingNote(working.note, nextCategory);
  const categoryChanged = nextCategory !== working.category;
  const noteChanged = Boolean(nextNote) && nextNote !== (working.note || "");
  if (!categoryChanged && !noteChanged && !restored) {
    return { changed: false, rejected: false, restored: false, exp: working };
  }
  const next = {
    ...working,
    category: nextCategory,
    note: nextNote || working.note,
    categoryCorrectedFrom: categoryChanged
      ? working.categoryCorrectedFrom || working.category || null
      : working.categoryCorrectedFrom || null,
    categoryCorrectedAtUtc: categoryChanged
      ? new Date().toISOString()
      : working.categoryCorrectedAtUtc || null,
  };
  upsertExperience(cityId, next);
  return {
    changed: true,
    rejected: false,
    restored,
    exp: next,
    from: working.category,
    to: nextCategory,
  };
}

function recategorizeLibraryResult({ corrections, rejected, restored }) {
  return {
    schema: "luxora_experience_category_correction_v1",
    atUtc: new Date().toISOString(),
    correctionCount: corrections.length,
    rejectedCount: rejected.length,
    restoredCount: restored.length,
    corrections,
    rejected,
    restored,
  };
}

function recordRecategorizeResult(cityId, exp, result, corrections, rejected, restored) {
  if (result.rejected && result.changed) {
    rejected.push({
      cityId,
      name: exp.name,
      reason: result.exp?.rejectReason || "chrome_or_non_place_heading",
    });
  } else if (result.restored) {
    restored.push({ cityId, name: exp.name });
  }
  if (result.changed && !result.rejected && result.from !== result.to) {
    corrections.push({
      cityId,
      name: exp.name,
      from: result.from,
      to: result.to,
      verified: exp.itineraryReady === true || exp.operationalFactsVerified === true,
    });
  }
}

export function recategorizeKnowledgeLibrary({ cityIds = null } = {}) {
  const cities = cityIds || researchEligibleCityIds();
  const corrections = [];
  const rejected = [];
  const restored = [];
  for (const cityId of cities) {
    for (const exp of listExperiences(cityId)) {
      recordRecategorizeResult(
        cityId,
        exp,
        recategorizeExperience(cityId, exp),
        corrections,
        rejected,
        restored,
      );
    }
  }
  return recategorizeLibraryResult({ corrections, rejected, restored });
}

export async function recategorizeKnowledgeLibraryAsync({ cityIds = null } = {}) {
  const cities = cityIds || researchEligibleCityIds();
  const corrections = [];
  const rejected = [];
  const restored = [];
  let seen = 0;
  for (const cityId of cities) {
    for (const exp of listExperiences(cityId)) {
      recordRecategorizeResult(
        cityId,
        exp,
        recategorizeExperience(cityId, exp),
        corrections,
        rejected,
        restored,
      );
      if (++seen % 25 === 0) {
        await new Promise((resolve) => setImmediate(resolve));
      }
    }
  }
  return recategorizeLibraryResult({ corrections, rejected, restored });
}
