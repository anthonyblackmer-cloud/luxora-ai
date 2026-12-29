/**
 * Verification standards for discovered candidates.
 * Distinguishes authoritative primary existence from facts that still
 * require independent corroboration. Does not weaken dining, hours,
 * price, sentiment, or invent-guard gates.
 */

const ENCYCLOPEDIA_HOST =
  /wikipedia\.org|wikivoyage\.org|wikidata\.org|wikiquote\.org|mediawiki\.org/i;

const OPEN_DATA_HOST =
  /openstreetmap\.org|overturemaps|geoapify\.com|wikidata\.org/i;

const AUTHORITATIVE_HOST =
  /(^|\.)gov$|(^|\.)gov\.|(^|\.)mil$|nps\.gov|recreation\.gov|floridastateparks\.org|state\.fl\.us|michigan\.gov|wisconsin\.gov|sc\.gov|dnr\.|parks\.ny|nycgovparks\.org/i;

const TOURISM_AUTHORITY_HOST =
  /visit[a-z0-9-]+\.|travel[a-z0-9-]+\.|puremichigan|travelwisconsin|charlestoncvb|explorecharleston|discovermilton|frankenmuth\.org|wisconsindells\.com/i;

const EDITORIAL_OR_LISTING_HOST =
  /eater\.com|timeout\.com|thrillist\.com|tripadvisor\.|yelp\.|opentable\.|facebook\.|instagram\.|wikipedia\.org|wikivoyage\.org/i;

const DINING_CHAIN_RE =
  /\b(mcdonald'?s|burger king|wendy'?s|subway|starbucks|dunkin|ihop|applebee'?s|chili'?s|olive garden|taco bell|kfc|popeyes|chipotle|domino'?s|pizza hut|papa john'?s?|marco'?s pizza|mod pizza|maple street biscuit|checkers|sonic|arby'?s|five guys|chick-fil-a|panda express|outback|longhorn|texas roadhouse|cracker barrel|denny'?s|waffle house|buffalo wild wings|wingstop|cheesecake factory|famous dave'?s|noodles(?:\s*&\s*|\s+and\s+)company|culver'?s|bob evans|huhot)\b/i;

function hostOf(url) {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

function compactHost(host) {
  return String(host || "").replace(/[^a-z0-9]/g, "");
}

export function isEncyclopediaUrl(url) {
  return ENCYCLOPEDIA_HOST.test(hostOf(url));
}

export function isOpenDataUrl(url) {
  return OPEN_DATA_HOST.test(hostOf(url));
}

export function officialWebsiteHost(candidate = {}) {
  const urls = [
    candidate?.practical?.website,
    candidate?.discoverySourceUrl,
    candidate?.website,
  ].filter(Boolean);
  for (const url of urls) {
    const host = hostOf(url);
    if (!host || isEncyclopediaUrl(url) || isOpenDataUrl(url)) continue;
    if (/facebook|instagram|tripadvisor|yelp|opentable|google\.|eater\.com|timeout\.com|thrillist\.com/i.test(host)) continue;
    return host;
  }
  return "";
}

export function nameMatchesHost(name, host) {
  const compactName = String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
  const compact = compactHost(host);
  if (compactName.length < 5 || compact.length < 5) return false;
  return compact.includes(compactName.slice(0, Math.min(12, compactName.length))) ||
    compactName.includes(compact.slice(0, Math.min(12, compact.length)));
}

/**
 * Authoritative primary: government/park authority, official operator site,
 * or official tourism venue page whose identity matches the candidate.
 * Wikipedia, OSM, and generic listing homepages are not authoritative primaries.
 */
export function isGenericBrandHubUrl(url, name = "") {
  const raw = String(url || "");
  let pathName = "";
  let host = "";
  try {
    const parsed = new URL(raw);
    host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    pathName = parsed.pathname.toLowerCase().replace(/\/+$/, "") || "/";
  } catch {
    return false;
  }
  if (/creditcard|rewardscreditcard|barclaycard/.test(host)) return true;
  const brand = String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  if (
    /wyndhamhotels\.com$/.test(host) &&
    /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(days-inn|super-8|laquinta|microtel|travelodge|baymont|wingate|ramada|howard-johnson|americinn)$/.test(
      pathName,
    )
  ) {
    return true;
  }
  if (brand && pathName === `/${brand}` && /wyndhamhotels\.com$|americinn\.com$|choicehotels\.com$/.test(host)) {
    return true;
  }
  return false;
}

export function isGenericChainVenueName(name) {
  return /^(days inn|super 8|motel 6|hampton inn|holiday inn|comfort inn|quality inn|red roof inn|la quinta|baymont|wingate|americinn|marriott|hilton|hyatt|westin|sheraton)$/i.test(
    String(name || "").trim(),
  );
}

export function isEditorialOrListingUrl(url) {
  return EDITORIAL_OR_LISTING_HOST.test(hostOf(url));
}

/** Venue-specific pages on major authorized business listings (not search/home). */
export function isAuthorizedBusinessListingUrl(url) {
  try {
    const u = new URL(url);
    const host = u.hostname.toLowerCase().replace(/^www\./, "");
    const p = u.pathname;
    if (/yelp\.com$/.test(host) && /\/biz\/[^/]+/.test(p)) return true;
    if (/opentable\.com$/.test(host) && /\/r\//.test(p)) return true;
    if (/tripadvisor\.(com|ca|co\.uk)$/.test(host) && /_(Review|Details)-g\d+/i.test(p)) return true;
    if (/google\.com$/.test(host) && /\/maps\/place\//i.test(p)) return true;
    if (/facebook\.com$/.test(host) && /\/(pages\/|p\/|place\/)/i.test(p)) return true;
    return false;
  } catch {
    return false;
  }
}

export function isAuthoritativeListingPrimary({
  url,
  name,
  identityMatch = false,
  locationSignal = false,
} = {}) {
  if (!url || !identityMatch || !locationSignal) return false;
  if (!isAuthorizedBusinessListingUrl(url)) return false;
  if (isEncyclopediaUrl(url) || isOpenDataUrl(url)) return false;
  if (isGenericBrandHubUrl(url, name) || isGenericChainVenueName(name)) return false;
  if (isBrandHomepageUrl(url) && isNationalDiningChain(name)) return false;
  return true;
}

/** Per-fact states for customer-facing honesty (never fabricate). */
/** Isolated venues re-enter the queue when corroboration evidence arrives after isolation. */
export function hasRecoverableNewEvidence(candidate) {
  if (candidate?.verificationIsolated !== true) return false;
  const since = Date.parse(candidate.verificationIsolatedAtUtc || "");
  if (!Number.isFinite(since)) return false;
  return (candidate.evidence || []).some((ev) => {
    if (!ev?.atUtc) return false;
    const at = Date.parse(ev.atUtc);
    if (!Number.isFinite(at) || at <= since) return false;
    if (ev.ok === true && ev.url) return true;
    if (ev.kind === "allowlisted_page_heading" && ev.url) return true;
    return false;
  });
}

export function verifiedFactLedger({
  identityVerified = false,
  locationVerified = false,
} = {}) {
  const unknown = "unknown";
  return {
    identity: identityVerified ? "verified" : unknown,
    location: locationVerified ? "verified" : unknown,
    hours: unknown,
    pricing: unknown,
    menu: unknown,
    sentiment: unknown,
    quality: unknown,
    note: "Only identity/location may be verified here; other fields stay unknown until independently corroborated.",
  };
}

export function isNationalDiningChain(name) {
  return DINING_CHAIN_RE.test(String(name || ""));
}

export function isBrandHomepageUrl(url) {
  try {
    const parsed = new URL(url);
    const pathName = parsed.pathname.toLowerCase().replace(/\/+$/, "") || "/";
    return pathName === "/" || pathName === "/locations" || pathName === "/location";
  } catch {
    return false;
  }
}

export function isAuthoritativePrimary({
  url,
  name,
  candidate = {},
  sourceKind = null,
  identityMatch = false,
  operatingSignal = false,
} = {}) {
  if (!url || !identityMatch || !operatingSignal) return false;
  if (isEncyclopediaUrl(url) || isOpenDataUrl(url) || isEditorialOrListingUrl(url)) return false;
  if (isGenericBrandHubUrl(url, name) || isGenericChainVenueName(name)) return false;
  if (isBrandHomepageUrl(url) && isNationalDiningChain(name)) return false;
  const host = hostOf(url);
  if (!host) return false;
  const kind = String(sourceKind || candidate.sourceKind || "").toLowerCase();
  const officialHost = officialWebsiteHost(candidate);
  if (AUTHORITATIVE_HOST.test(host)) return true;
  if (/official_|park_authority|municipal|state_park|government/.test(kind)) return true;
  if (officialHost && (host === officialHost || host.endsWith(`.${officialHost}`))) {
    return true;
  }
  if (nameMatchesHost(name, host) && !TOURISM_AUTHORITY_HOST.test(host)) return true;
  if (
    TOURISM_AUTHORITY_HOST.test(host) &&
    identityMatch &&
    /listing|attraction|lodging|hotel|park|venue/.test(`${kind} ${url}`)
  ) {
    return true;
  }
  return false;
}

export function verificationDecision({
  primaryOk = false,
  authoritativePrimary = false,
  authoritativeListing = false,
  independentPair = false,
  independentHostCount = 0,
  geoOnDestination = true,
  locationSignal = false,
} = {}) {
  if (!geoOnDestination) {
    return {
      verified: false,
      standard: "geo_mismatch",
      requiresIndependentSources: true,
      note: "Coordinates do not belong to the destination.",
    };
  }
  if (primaryOk && authoritativePrimary) {
    return {
      verified: true,
      standard: "authoritative_primary_existence",
      requiresIndependentSources: false,
      note: "Named venue existence established by an authoritative primary source. Hours, prices, quality, and sentiment remain unverified.",
      identityVerified: true,
      locationVerified: locationSignal,
    };
  }
  if (primaryOk && authoritativeListing) {
    return {
      verified: true,
      standard: "authorized_listing_identity",
      requiresIndependentSources: false,
      note: "Venue identity and location established from an authorized business listing consistent with the destination. Hours, menu, pricing, and sentiment remain unknown.",
      identityVerified: true,
      locationVerified: locationSignal,
    };
  }
  if (primaryOk && (independentPair || independentHostCount >= 2)) {
    return {
      verified: true,
      standard: "primary_plus_independent_corroboration",
      requiresIndependentSources: true,
      note: "Primary operating evidence plus an independent public mention. Hours, prices, quality, and sentiment remain unverified.",
      identityVerified: true,
      locationVerified: locationSignal,
    };
  }
  return {
    verified: false,
    standard: "insufficient_corroboration",
    requiresIndependentSources: !authoritativePrimary,
    note: "Insufficient corroboration — not recommendation-ready.",
  };
}
