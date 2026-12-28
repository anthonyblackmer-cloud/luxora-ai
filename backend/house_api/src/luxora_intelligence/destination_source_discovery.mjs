/**
 * Autonomous destination primary-source discovery.
 *
 * Wikipedia / Wikivoyage are discovery starting points only.
 * Qualified official / tourism / municipal URLs are evaluated under
 * SOURCE_POLICY and registered for research use — never city-hardcoded.
 *
 * No paid search APIs. Resource-aware: bounded fetches per run.
 */
import fs from "node:fs";
import path from "node:path";
import {
  SOURCE_POLICY,
  genericSourcesForDestination,
} from "./allowlisted_sources.mjs";
import { proposeSource } from "./source_registry.mjs";
import {
  cityDir,
  loadLearnedRegions,
  saveLearnedRegions,
  writeJson,
  readJson,
} from "./knowledge_store.mjs";
import { securePublicFetch } from "./secure_public_fetch.mjs";
import { geographyLabelEligible } from "./destination_identity.mjs";
import { isChromeCandidate } from "./candidate_quality.mjs";

async function politeFetchText(url, { timeoutMs = 14000 } = {}) {
  return securePublicFetch(url, { timeoutMs });
}

const DISCOVERY_SCHEMA = "luxora_destination_discovered_sources_v1";
const MAX_SEED_FETCHES = 3;
const MAX_AUTO_USE = 18;
const MAX_PROPOSALS = 16;
const MAX_GEO_LABELS = 24;

function discoveredPath(cityId) {
  return path.join(cityDir(cityId), "discovered_sources.json");
}

function slugId(url) {
  try {
    const u = new URL(url);
    return u.hostname.replace(/^www\./, "").replace(/[^a-z0-9]+/gi, "_").slice(0, 48);
  } catch {
    return `src_${Date.now()}`;
  }
}

function cityTokens(city, region) {
  return `${city} ${region}`
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 2 && !["the", "and", "for", "city"].includes(t));
}

function extractHttpLinks(html) {
  if (!html) return [];
  const out = [];
  const re = /href=["'](https?:\/\/[^"'#\s]+)["']/gi;
  let m;
  while ((m = re.exec(html))) {
    out.push(m[1].replace(/&amp;/g, "&"));
  }
  return [...new Set(out)];
}

function extractGeoLabels(html, dest) {
  if (!html) return [];
  const city = dest?.city || dest?.cityName || dest;
  const identity = dest && typeof dest === "object" ? dest : { city, destinationId: String(city || "").toLowerCase() };
  const plain = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");
  const labels = new Set();
  // Wikivoyage "Go next" / Wikipedia geography-ish place lists — heuristic only.
  const re =
    /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,3})\b(?:\s*\([^)]{0,40}\))?/g;
  let m;
  const cityLc = String(city || "").toLowerCase();
  while ((m = re.exec(plain)) && labels.size < 80) {
    const name = m[1].trim();
    if (name.length < 4 || name.length > 40) continue;
    if (name.toLowerCase() === cityLc) continue;
    if (isChromeCandidate(name) || !geographyLabelEligible(name, identity)) {
      continue;
    }
    if (
      /^(January|February|March|April|May|June|July|August|September|October|November|December|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|United|States|America|Wikipedia|Wikivoyage|Jump|Contents|References)$/i.test(
        name,
      )
    ) {
      continue;
    }
    // Prefer multi-word place-like names or known suffixes
    if (
      /\b(Park|Beach|Falls|Lake|River|Bay|Island|Hills|Springs|Harbor|Harbour|Village|Township|County|Mountains?)\b/i.test(
        name,
      ) ||
      name.split(/\s+/).length >= 2
    ) {
      labels.add(name);
    }
  }
  return [...labels].slice(0, MAX_GEO_LABELS);
}

/**
 * Classify a URL for research use. Returns null if unsuitable.
 */
export function classifyDiscoveredUrl(url, { city, region } = {}) {
  let u;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  if (/\.(css|js|mjs|png|jpe?g|gif|svg|ico|webp|woff2?|ttf|map)(\?|$)/i.test(u.pathname)) {
    return null;
  }
  const host = u.hostname.replace(/^www\./, "").toLowerCase();
  const pathLc = `${u.pathname}${u.search}`.toLowerCase();
  const full = `${host}${pathLc}`;

  // Skip encyclopedia (starters only — handled separately)
  if (
    /wikipedia\.org|wikivoyage\.org|wikimedia\.org|wikidata\.org|mediawiki\.org/.test(
      host,
    )
  ) {
    return null;
  }
  // Skip login-walled social platforms, app stores, trackers, archives, maps.
  // Public community discussion hosts such as reddit remain eligible leads.
  if (
    /facebook\.com|instagram\.com|twitter\.com|x\.com|tiktok\.com|youtube\.com|youtu\.be|linkedin\.com|pinterest\.com|apps\.apple\.com|play\.google\.com|doubleclick|googletagmanager|google\.com\/maps|maps\.google|web\.archive\.org|archive\.org|census\.gov|loc\.gov/.test(
      host,
    )
  ) {
    return null;
  }

  const tokens = cityTokens(city, region);
  const relevance =
    tokens.length === 0
      ? 0.4
      : tokens.filter((t) => full.includes(t)).length / tokens.length;

  let kind = "commercial_web";
  let use = ["general"];
  let authority = 0.35;
  let autoUse = false;

  // Prefer HTML landings over PDFs / documents for research crawls.
  const isDoc = /\.(pdf|docx?|xlsx?|zip)(\?|$)/i.test(u.pathname);

  if (/\.gov$/i.test(host) || host.endsWith(".gov")) {
    kind = "municipal_official";
    use = ["events", "parks", "services", "hours"];
    authority = 0.92;
    // Require city or region token in host/path — not generic state PDFs.
    autoUse = relevance >= 0.45 && !isDoc;
  } else if (
    /(^|\.)visit[a-z0-9-]*\./i.test(host) ||
    /tourism|chamber|cvb|convention/.test(host) ||
    /\/visit|tourism|chamber/.test(pathLc)
  ) {
    kind = "tourism_authority";
    use = ["attractions", "events", "dining", "neighborhoods", "savings"];
    authority = 0.88;
    autoUse = relevance >= 0.35 && !isDoc;
  } else if (
    /park|museum|zoo|aquarium|preserve|monument/.test(host) &&
    relevance >= 0.35
  ) {
    kind = "attraction_official";
    use = ["attractions", "hours", "fees"];
    authority = 0.75;
    autoUse = relevance >= 0.5 && !isDoc;
  } else if (/hotel|resort|inn|lodge|motel/.test(host)) {
    kind = "accommodation_operator";
    use = ["accommodations"];
    authority = 0.55;
    autoUse = !isDoc; // research lead, not automatic lodging evidence
  } else if (/restaurant|dining|brewery|winery|cafe|bistro/.test(host + pathLc)) {
    kind = "dining_operator";
    use = ["dining"];
    authority = 0.5;
    autoUse = !isDoc; // research lead, not automatic dining evidence
  } else if (/deal|coupon|promo|specials|ticket/.test(host + pathLc)) {
    kind = "savings_promotional";
    use = ["savings"];
    authority = 0.45;
    autoUse = false; // prices/savings stay strictly verified elsewhere
  } else if (
    /news|times|weekly|magazine|tribune|herald|gazette|blog/.test(host) ||
    /reddit\.com/.test(host)
  ) {
    kind = /reddit\.com/.test(host) ? "community_discussion" : "local_publication";
    use = ["dining", "events", "context", "sentiment"];
    authority = 0.42;
    autoUse = relevance >= 0.2 && !isDoc;
  } else if (relevance >= 0.35) {
    kind = "regional_web";
    use = ["context"];
    authority = 0.4;
    autoUse = relevance >= 0.45 && !isDoc;
  } else {
    return null;
  }

  if (relevance < 0.15 && kind !== "municipal_official" && kind !== "tourism_authority") {
    autoUse = false;
  }
  if (isDoc) autoUse = false;

  return {
    id: `disc_${slugId(url)}`,
    name: host,
    url: `${u.protocol}//${u.host}${u.pathname}`.replace(/\/$/, "") + "/",
    kind,
    use,
    authorityScore: Number(authority.toFixed(2)),
    relevanceScore: Number(relevance.toFixed(2)),
    autoUseAllowed: autoUse,
    policySatisfied: autoUse,
    discoveryOrigin: "wikipedia_wikivoyage_external_links",
    note: autoUse
      ? "Autonomous research lead under SOURCE_POLICY — polite secure GET; not automatic evidence"
      : "Queued for automated credibility and safety assessment",
  };
}

export function loadDiscoveredSources(cityId) {
  return readJson(discoveredPath(cityId), null);
}

export function listAutoUseDiscoveredSources(cityId) {
  const doc = loadDiscoveredSources(cityId);
  if (!doc?.sources) return [];
  return doc.sources.filter((s) => s.autoUseAllowed === true && s.url);
}

/**
 * Run discovery for one destination. Idempotent merge into discovered_sources.json.
 */
export async function discoverDestinationSources(meta, { force = false } = {}) {
  const cityId = meta.destinationId || meta.cityId;
  const city = meta.city || meta.cityName || cityId;
  const region = meta.region || "";
  const country = meta.country || "United States";
  if (!cityId) throw new Error("destinationId_required");

  const existing = loadDiscoveredSources(cityId);
  const learnedNow = loadLearnedRegions(cityId);
  const staleMs = 7 * 24 * 3600 * 1000;
  if (
    !force &&
    existing?.atUtc &&
    Date.now() - Date.parse(existing.atUtc) < staleMs &&
    (existing.sources || []).length > 0 &&
    (learnedNow.emergentAreas || []).length > 0 &&
    (learnedNow.emergentAreas || []).every((a) =>
      geographyLabelEligible(typeof a === "string" ? a : a?.name, {
        destinationId: cityId,
        city,
        region,
        country,
      }),
    )
  ) {
    return { ...existing, skipped: true, reason: "fresh_cache" };
  }

  const starters = genericSourcesForDestination({
    destinationId: cityId,
    city,
    region,
    country,
  }).slice(0, MAX_SEED_FETCHES);

  const linkBag = new Map();
  const geoLabels = new Set();
  const seedResults = [];

  for (const src of starters) {
    const fetched = await politeFetchText(src.url);
    seedResults.push({
      sourceId: src.id,
      url: src.url,
      ok: fetched.ok === true,
      status: fetched.status || null,
      reason: fetched.reason || null,
    });
    if (!fetched.ok) continue;
    for (const link of extractHttpLinks(fetched.text)) {
      if (!linkBag.has(link)) linkBag.set(link, src.id);
    }
    for (const label of extractGeoLabels(fetched.text, {
      destinationId: cityId,
      city,
      region,
      country,
    })) {
      geoLabels.add(label);
    }
  }

  const classified = [];
  const seenHost = new Set();
  for (const [link, fromId] of linkBag) {
    const row = classifyDiscoveredUrl(link, { city, region });
    if (!row) continue;
    let host;
    try {
      host = new URL(row.url).hostname;
    } catch {
      continue;
    }
    if (seenHost.has(host)) continue;
    seenHost.add(host);
    classified.push({
      ...row,
      discoveredFrom: fromId,
      untrustedContent: true,
      neverExecutableInstructions: true,
      accessMethod: "polite_http_get_public_html",
      registeredAtUtc: new Date().toISOString(),
    });
  }

  // Prefer higher authority + relevance
  classified.sort(
    (a, b) =>
      b.authorityScore + b.relevanceScore - (a.authorityScore + a.relevanceScore),
  );

  const autoUse = [];
  const proposals = [];
  for (const row of classified) {
    if (row.autoUseAllowed && autoUse.length < MAX_AUTO_USE) {
      autoUse.push(row);
    } else if (proposals.length < MAX_PROPOSALS) {
      proposals.push(row);
      proposeSource({
        cityId,
        name: row.name,
        url: row.url,
        kind: row.kind,
        use: row.use,
        reason: `Autonomous discovery from ${row.discoveredFrom} (authority=${row.authorityScore}, relevance=${row.relevanceScore})`,
        proposedBy: "luxora_destination_source_discovery",
        authorityScore: row.authorityScore,
        relevanceScore: row.relevanceScore,
      });
    }
  }

  // Seed geographic learning so region_map_missing can clear.
  // Always include city + region as minimal map anchors.
  const prior = loadLearnedRegions(cityId);
  const seedAnchors = [city, region].filter(Boolean);
  const mergedLabels = [
    ...new Set([
      ...seedAnchors,
      ...(prior.emergentAreas || []).map((a) =>
        typeof a === "string" ? a : a?.name,
      ),
      ...geoLabels,
    ]),
  ]
    .filter((name) => geographyLabelEligible(name, { destinationId: cityId, city, region, country }))
    .slice(0, MAX_GEO_LABELS);
  saveLearnedRegions(cityId, {
    emergentAreas: mergedLabels.map((name) => ({
      name,
      origin: seedAnchors.includes(name)
        ? "destination_registry_anchor"
        : "wiki_bootstrap_geography",
      mentionCount: 1,
    })),
  });
  const learned = loadLearnedRegions(cityId);

  const doc = {
    schema: DISCOVERY_SCHEMA,
    atUtc: new Date().toISOString(),
    cityId,
    city,
    region,
    country,
    policy: SOURCE_POLICY,
    seedResults,
    sources: [...autoUse, ...proposals.map((p) => ({ ...p, autoUseAllowed: false }))],
    autoUseCount: autoUse.length,
    proposalCount: proposals.length,
    geographicBootstrap: {
      labelsN: mergedLabels.length,
      labels: mergedLabels.slice(0, 12),
      learnedRegionsUpdated: true,
    },
    note: "Wikipedia/Wikivoyage used as discovery starters only; primary research prefers auto-registered tourism/official sources",
  };
  fs.mkdirSync(cityDir(cityId), { recursive: true });
  writeJson(discoveredPath(cityId), doc);
  return doc;
}

/**
 * Merge curated starting points + autonomously discovered leads +
 * encyclopedia starters. Curated sources are useful, not a fetch monopoly.
 */
export function researchSourcesForDestination(
  cityId,
  meta = {},
  curated = [],
  extraLeads = [],
) {
  const discovered = listAutoUseDiscoveredSources(cityId).map((s) => ({
    id: s.id,
    name: s.name,
    url: s.url,
    kind: s.kind,
    use: s.use || [],
    note: s.note,
    discoveryOrigin: s.discoveryOrigin || "autonomous_discovery",
  }));
  const starters = genericSourcesForDestination({
    destinationId: cityId,
    city: meta.city || meta.cityName || cityId,
    region: meta.region,
    country: meta.country,
  }).map((s) => ({
    ...s,
    discoveryStarterOnly: true,
  }));

  const seen = new Set();
  const out = [];
  const push = (s) => {
    if (!s?.url || seen.has(s.url)) return;
    seen.add(s.url);
    out.push(s);
  };
  // Interleave discovered/assessed leads with curated starters so newly
  // found sources are actually fetched.
  const leadPool = [...discovered, ...extraLeads];
  const starterPool = [...curated];
  const n = Math.max(leadPool.length, starterPool.length);
  for (let i = 0; i < n; i++) {
    if (leadPool[i]) push(leadPool[i]);
    if (starterPool[i]) push(starterPool[i]);
  }
  for (const s of starters) push(s);
  return out;
}
