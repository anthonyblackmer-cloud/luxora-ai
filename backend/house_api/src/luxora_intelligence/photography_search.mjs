/**
 * Progressive photography query reformulation and retry policy.
 * A failed search is a research outcome; identical queries are not repeated.
 */

const STOP = new Set([
  "the",
  "and",
  "for",
  "with",
  "from",
  "admission",
  "ticket",
  "tickets",
  "tour",
  "tours",
  "experience",
  "official",
]);

const HISTORICAL_NAMES = {
  "castillo de san marcos": ["Castillo de San Marcos National Monument", "Fort Marion"],
  "kennedy space center": ["John F. Kennedy Space Center", "Cape Canaveral"],
  "magic kingdom": ["Magic Kingdom Park", "Walt Disney World Magic Kingdom"],
  epcot: ["EPCOT Center", "Epcot Walt Disney World"],
  "brooklyn bridge park": ["Brooklyn Bridge Park New York"],
};

function cleanTitle(title) {
  return String(title || "")
    .replace(/[’']/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function simplifiedName(title) {
  return cleanTitle(title)
    .replace(/\b(admission|tickets?|tours?|experience|visit)\b/gi, " ")
    .replace(/[—–-].*$/, " ")
    .replace(/[^a-zA-Z0-9' ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function alternateSpellings(title) {
  const t = cleanTitle(title);
  const out = new Set();
  if (t.includes("'")) out.add(t.replace(/'/g, ""));
  if (/saint /i.test(t)) out.add(t.replace(/saint /gi, "St. "));
  if (/\bst\. /i.test(t)) out.add(t.replace(/\bst\. /gi, "Saint "));
  if (/deleon/i.test(t)) out.add(t.replace(/deleon/gi, "De Leon"));
  if (/de leon/i.test(t)) out.add(t.replace(/de leon/gi, "DeLeon"));
  return [...out].filter((x) => x && x.toLowerCase() !== t.toLowerCase());
}

export function cityLabel(cityId) {
  return String(cityId || "")
    .replace(/-/g, " ")
    .replace(/\bnyc\b/i, "New York")
    .replace(/\bvegas\b/i, "Las Vegas")
    .trim();
}

export function buildSearchStrategies(entity = {}) {
  const title = cleanTitle(entity.title || entity.entityId);
  const simple = simplifiedName(title) || title;
  const city = cityLabel(entity.cityId);
  const region = String(entity.region || "").trim();
  const strategies = [];
  const push = (id, query, extra = {}) => {
    const q = String(query || "").replace(/\s+/g, " ").trim();
    if (!q) return;
    if (strategies.some((s) => s.query.toLowerCase() === q.toLowerCase() && s.id === id)) return;
    strategies.push({ id, query: q.slice(0, 140), ...extra });
  };

  push("exact_venue", title);
  if (simple && simple !== title) push("simplified_name", simple);
  for (const alt of alternateSpellings(title)) push("alternative_spelling", alt);
  if (city) push("geographic_context", `${simple} ${city}`);
  if (city && region) push("official_landmark", `${simple} ${city} ${region}`);
  const hist = HISTORICAL_NAMES[title.toLowerCase()] || HISTORICAL_NAMES[simple.toLowerCase()];
  if (hist) {
    for (const name of hist) push("historical_name", city ? `${name} ${city}` : name);
  }
  if (entity.entityType === "destination") {
    push("destination_hero", `${entity.title || city} skyline OR waterfront OR downtown`);
    if (region) push("destination_region", `${entity.title || city} ${region}`);
  }
  return strategies;
}

export function queryFingerprint(provider, query) {
  return `${provider}::${String(query || "").trim().toLowerCase()}`;
}

export function nextRetryDelayMs(attempts) {
  const n = Math.max(1, Number(attempts) || 1);
  const hours = Math.min(72, 2 ** Math.min(6, n - 1));
  return hours * 60 * 60 * 1000;
}

export function shouldAttemptEntity(searchState, { now = Date.now() } = {}) {
  if (!searchState) return true;
  // Untried reformulations continue immediately. Backoff applies only after
  // the current strategy set is exhausted, so one miss cannot stall the queue.
  if (searchState.exhausted !== true) return true;
  const next = Date.parse(searchState.nextRetryAtUtc || "");
  if (Number.isFinite(next) && now < next) return false;
  return true;
}

export function nextUntriedStrategy(entity, searchState = {}, providers = []) {
  const strategies = buildSearchStrategies(entity);
  const tried = new Set(searchState.triedFingerprints || []);
  for (const provider of providers) {
    for (const strategy of strategies) {
      const fp = queryFingerprint(provider, strategy.query);
      if (!tried.has(fp)) {
        return { provider, strategy, fingerprint: fp, strategies };
      }
    }
  }
  return null;
}

export function recordSearchOutcome(searchState, {
  fingerprint,
  provider,
  query,
  strategyId,
  reason,
  ok,
} = {}) {
  const prev = searchState || {
    attempts: 0,
    triedFingerprints: [],
    failures: [],
  };
  const attempts = Number(prev.attempts || 0) + 1;
  const tried = [...new Set([...(prev.triedFingerprints || []), fingerprint].filter(Boolean))];
  const failures = ok
    ? prev.failures || []
    : [
        {
          atUtc: new Date().toISOString(),
          provider,
          query,
          strategyId,
          reason: reason || "no_results",
        },
        ...(prev.failures || []),
      ].slice(0, 12);
  return {
    attempts,
    lastProvider: provider || null,
    lastQuery: query || null,
    lastStrategyId: strategyId || null,
    lastReason: ok ? "published_or_candidate" : reason || "no_results",
    lastAttemptAtUtc: new Date().toISOString(),
    nextRetryAtUtc: ok ? null : new Date(Date.now() + nextRetryDelayMs(attempts)).toISOString(),
    triedFingerprints: tried.slice(-40),
    failures,
    exhausted: false,
  };
}

export function markSearchExhausted(searchState) {
  const prev = searchState || { attempts: 1 };
  return {
    ...prev,
    exhausted: true,
    lastReason: "strategies_exhausted",
    nextRetryAtUtc: new Date(Date.now() + nextRetryDelayMs(prev.attempts || 1)).toISOString(),
  };
}

export function titleTokens(title) {
  return String(title || "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 3 && !STOP.has(t));
}
