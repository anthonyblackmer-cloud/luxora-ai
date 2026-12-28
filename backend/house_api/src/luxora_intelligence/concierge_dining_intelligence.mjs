/**
 * House-side dining candidate expansion for Concierge chat.
 *
 * Root cause: mobile gems-first context starves OpenAI to ~Prato + Sanford
 * RiverWalk; East End Market arrives via intelligence seeds. This module
 * remediates without a mobile rebuild by expanding/replacing dining
 * candidates server-side and deprioritizing already-recommended titles.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildVerifiedKnowledgeHints } from "./knowledge_bridge.mjs";
import { isNationalChain } from "./open_intel_adapters.mjs";
import { isChromeCandidate, looksLikePlaceName } from "./candidate_quality.mjs";
import {
  applyDiningVenueFacts,
  diningFactsForPrompt,
  isClosedOrStaleDiningName,
  placeFitsDiningIntent,
} from "./dining_venue_facts.mjs";
import {
  evaluateCustomerEligibility,
  isExcludedFromCustomerRecommendations,
  loadDestinationCatalog,
} from "./knowledge_maintenance.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "../../../..");

const DINING_INTENT_RE =
  /\b(restaurant|restaurants|dining|dinner|lunch|brunch|breakfast|eat|eats|food|cuisine|romantic dinner|date night|steakhouse|sushi|italian|mexican|thai|indian|chinese|seafood|cafe|café|bistro|tavern|where (?:should|can|to) (?:we |i )?(?:eat|dine)|something to eat|foodie|reservations?)\b/i;

const ALTERNATIVES_RE =
  /\b(something else|alternatives?|another (?:option|place|spot)|different (?:restaurant|place|spot)|other (?:options?|places?|restaurants?)|not (?:that|the same)|besides (?:those|that)|fresh (?:ideas?|suggestions?)|more options|not .*again)\b/i;

const MEAL_SLOT_RE = {
  brunch: /\bbrunch\b/i,
  breakfast: /\b(breakfast|morning (?:meal|coffee))\b/i,
  lunch: /\b(lunch|midday|noon)\b/i,
  dinner: /\b(dinner|evening meal|supper|date night|romantic)\b/i,
};

const CUISINE_TAG = [
  [/italian|pasta|pizza/i, "italian"],
  [/steak|steakhouse/i, "steak"],
  [/seafood|fish|oyster/i, "seafood"],
  [/mexican|taco|mezcal/i, "mexican"],
  [/turkish|mezze|kebab/i, "turkish"],
  [/cuban|medianoche|croqueta/i, "cuban"],
  [/japanese|sushi|ramen|izakaya/i, "japanese"],
  [/spanish|tapas|jaleo/i, "spanish"],
  [/french|bistro/i, "french"],
  [/bbq|barbecue|barbakoa/i, "bbq"],
  [/mediterranean|greek|mezze/i, "mediterranean"],
];

const FAMILY_RE = /\b(family|kids?|children|kid-friendly)\b/i;
const ROMANTIC_RE = /\b(romantic|date night|anniversary|intimate)\b/i;
const BUDGET_RE =
  /\b(budget|inexpensive|cheap|affordable|under \$?\d+|not expensive|casual)\b/i;
const LOCAL_RE = /\b(local|locals?|resident|neighborhood|non-tourist|off.?the.?beaten)\b/i;
const NEARBY_RE = /\b(nearby|near me|close by|walking distance|closest)\b/i;

/** Districts / walks that must not be treated as a restaurant. */
const NON_RESTAURANT_TITLES = new Set([
  "sanford riverwalk",
  "sanford river walk",
  "lake eola",
  "winter park alley",
  "disney springs",
  "tampa riverwalk",
  "the florida mall",
  "the mall at millenia",
  "orlando vineland premium outlets",
]);

let _diningCache = null;

function dartField(block, field) {
  const match = block.match(
    new RegExp(
      `\\b${field}:\\s*(?:'((?:\\\\'|[^'])*)'|"((?:\\\\"|[^"])*)")`,
    ),
  );
  const raw = match?.[1] ?? match?.[2];
  if (raw == null) return "";
  return raw.replace(/\\'/g, "'").replace(/\\"/g, '"');
}

function parseDiningPlacesFromDart(src, cityId = "orlando") {
  const places = [];
  const blocks = src.split(/LuxPlace\(/).slice(1);
  for (const block of blocks) {
    const id = dartField(block, "id");
    const title = dartField(block, "title");
    const location = dartField(block, "location");
    const description = dartField(block, "description");
    const moodRaw = block.match(/\bmoodTags:\s*\[([^\]]*)\]/)?.[1] || "";
    const moodTags = [...moodRaw.matchAll(/'([^']+)'/g)].map((x) => x[1]);
    const lat = Number(block.match(/\blatitude:\s*([-0-9.]+)/)?.[1] || NaN);
    const lng = Number(block.match(/\blongitude:\s*([-0-9.]+)/)?.[1] || NaN);
    const category = block.match(/\bcategory:\s*LuxPlaceCategory\.(\w+)/)?.[1] || "";
    if (!id || !title) continue;
    if (category && category !== "dining") continue;
    if (isNonRestaurant(title)) continue;
    places.push(
      applyDiningVenueFacts({
        id,
        title,
        category: "dining",
        location: location || (cityId === "orlando" ? "Orlando, FL" : cityId),
        description: description || "",
        moodTags,
        lat: Number.isFinite(lat) ? lat : null,
        lng: Number.isFinite(lng) ? lng : null,
        source: "trusted_catalog",
        cityId,
      }),
    );
  }
  return places;
}

function loadCuratedDiningFromDart(cityId = "orlando") {
  const cacheKey = String(cityId || "orlando");
  if (_diningCache?.cityId === cacheKey) return _diningCache.places;
  const places = [];
  const byId = new Map();
  if (cacheKey === "orlando") {
    const files = [
      path.join(REPO, "lib", "data", "curated_places_dining.dart"),
      path.join(REPO, "lib", "data", "curated_places_lodging.dart"),
    ];
    for (const dartPath of files) {
      if (!fs.existsSync(dartPath)) continue;
      const src = fs.readFileSync(dartPath, "utf8");
      for (const place of parseDiningPlacesFromDart(src, "orlando")) {
        const key = place.id || place.title.toLowerCase();
        if (!byId.has(key)) byId.set(key, place);
      }
    }
  } else {
    for (const place of loadDestinationCatalog(cacheKey)) {
      if (place.categoryFamily !== "dining" && place.category !== "dining") continue;
      if (isNonRestaurant(place.title)) continue;
      const key = place.id || place.title.toLowerCase();
      if (!byId.has(key)) {
        byId.set(
          key,
          applyDiningVenueFacts({
            ...place,
            category: "dining",
            moodTags: [],
            source: "trusted_catalog",
            cityId: cacheKey,
          }),
        );
      }
    }
  }
  const loaded = [...byId.values()];
  _diningCache = { cityId: cacheKey, places: loaded };
  return loaded;
}

function conversationHasDiningContext(messages = []) {
  for (const m of messages || []) {
    const content = String(m?.content || "");
    if (!content) continue;
    if (DINING_INTENT_RE.test(content)) return true;
    // Prior assistant dining lists usually bold restaurant titles.
    if (
      (m.role === "assistant" || m.role === "model") &&
      /\*\*[^*]{2,60}\*\*/.test(content) &&
      /\b(restaurant|dining|cuisine|menu|ambiance|dish|pasta|steak)\b/i.test(
        content,
      )
    ) {
      return true;
    }
  }
  return false;
}

export function detectDiningIntent(query, messages = []) {
  const q = String(query || "");
  if (!q.trim()) return { isDining: false };
  const wantAlternatives = ALTERNATIVES_RE.test(q);
  const directDining = DINING_INTENT_RE.test(q);
  // Follow-ups like "give me alternatives" inherit dining when the thread
  // already discussed restaurants — otherwise enrichment (and invent guards) skip.
  const isDining =
    directDining || (wantAlternatives && conversationHasDiningContext(messages));
  let mealSlot = null;
  for (const [slot, re] of Object.entries(MEAL_SLOT_RE)) {
    if (re.test(q)) {
      mealSlot = slot;
      break;
    }
  }
  const cuisines = [];
  for (const [re, tag] of CUISINE_TAG) {
    if (re.test(q)) cuisines.push(tag);
  }
  return {
    isDining,
    wantAlternatives,
    mealSlot,
    cuisines,
    family: FAMILY_RE.test(q),
    romantic: ROMANTIC_RE.test(q),
    budget: BUDGET_RE.test(q),
    local: LOCAL_RE.test(q),
    nearby: NEARBY_RE.test(q),
  };
}

export function extractMentionedPlaceTitles(messages = [], knownTitles = []) {
  const mentioned = new Set();
  const titles = knownTitles
    .map((t) => String(t || "").trim())
    .filter((t) => t.length >= 3);
  for (const m of messages) {
    if (!m || (m.role !== "assistant" && m.role !== "user")) continue;
    const content = String(m.content || "");
    for (const title of titles) {
      if (content.toLowerCase().includes(title.toLowerCase())) {
        mentioned.add(title);
      }
    }
  }
  return mentioned;
}

function isNonRestaurant(title) {
  const t = String(title || "").toLowerCase().trim();
  if (NON_RESTAURANT_TITLES.has(t)) return true;
  if (/\briverwalk\b|\briver walk\b/.test(t) && !/\brestaurant\b/.test(t)) {
    return true;
  }
  if (/\b(mall|outlets|theme park|springs state park)\b/.test(t) && !/\brestaurant\b/.test(t)) {
    return true;
  }
  return false;
}

function scoreDiningCandidate(place, intent, mentioned) {
  let score = 10;
  const title = String(place.title || "");
  const blob = `${title} ${place.description || ""} ${(place.moodTags || []).join(" ")}`.toLowerCase();
  const tags = (place.moodTags || []).map((t) => String(t).toLowerCase());

  if (mentioned.has(title)) {
    score -= intent.wantAlternatives ? 100 : 35;
  }
  if (isNonRestaurant(title)) score -= 80;

  if (intent.romantic && (tags.includes("romantic") || tags.includes("luxury"))) {
    score += 18;
  }
  if (intent.family && tags.includes("family")) score += 14;
  if (intent.budget && (tags.includes("hidden") || /deli|casual|no-frills|gem/.test(blob))) {
    score += 12;
  }
  if (intent.local && (tags.includes("hidden") || tags.includes("trending"))) {
    score += 10;
  }
  if (place.source === "intelligence_verified") {
    score += intent.local || intent.wantAlternatives ? 22 : 8;
  }
  if (intent.cuisines.length) {
    for (const c of intent.cuisines) {
      if ((place.cuisines || []).includes(c) || blob.includes(c) || title.toLowerCase().includes(c)) {
        score += 20;
      }
    }
  }
  if (intent.mealSlot === "breakfast" && (place.meals || []).includes("breakfast")) {
    score += 16;
  }
  if (intent.mealSlot === "brunch" && ((place.meals || []).includes("brunch") || (place.meals || []).includes("breakfast"))) {
    score += 14;
  }
  if (intent.mealSlot === "lunch" && (place.meals || []).includes("lunch")) {
    score += 10;
  }
  if (intent.mealSlot === "dinner" && (tags.includes("romantic") || tags.includes("luxury"))) {
    score += 6;
  }
  if (intent.budget && place.priceBand === "budget") score += 16;
  if (intent.budget && place.priceBand === "moderate") score += 8;
  if (intent.family && place.familyFriendly) score += 12;
  if (intent.local && place.localFavorite) score += 12;
  if (intent.romantic && place.romanticFit) score += 10;
  // Prefer real restaurants over markets/halls. East End Market was over-recommended
  // for general dining; keep it only when the ask is breakfast, brunch, family, or budget.
  if (place.foodHall || /\bmarket\b|\bfood hall\b|east end market/.test(blob)) {
    const marketAsk =
      intent.budget ||
      intent.family ||
      intent.local ||
      intent.mealSlot === "breakfast" ||
      intent.mealSlot === "brunch";
    score -= marketAsk ? 8 : 50;
  }
  // Light diversity salt from title hash so ties don't always pick the same three.
  let h = 0;
  for (let i = 0; i < title.length; i += 1) h = (h + title.charCodeAt(i) * (i + 1)) % 7;
  score += h;
  return score;
}

function diningHintsFromIntelligence(cityId, limit = 24) {
  const hints = buildVerifiedKnowledgeHints(cityId, { limit: 80 });
  return hints.filter((h) => {
    const cat = String(h.category || "").toLowerCase();
    const title = String(h.title || "");
    if (isNonRestaurant(title) || isClosedOrStaleDiningName(title)) return false;
    if (isChromeCandidate(title) || !looksLikePlaceName(title)) return false;
    if (
      /\b(family|kid)-friendly\b/i.test(title) &&
      /\brestaurants?\b/i.test(title)
    ) {
      return false;
    }
    if (isExcludedFromCustomerRecommendations(title, cityId, h)) return false;
    return (
      cat.includes("dining") ||
      cat.includes("restaurant") ||
      cat.includes("food") ||
      cat.includes("cuisine") ||
      /dining|restaurant|food|market|cafe|bistro/.test(cat)
    );
  }).slice(0, limit);
}

/**
 * Expand/replace context places for dining intents.
 * Returns enrichment fields to merge into concierge context.
 */
export function enrichConciergeContextForDining({
  cityId = "orlando",
  messages = [],
  context = {},
  userQuery = "",
} = {}) {
  const intent = detectDiningIntent(userQuery, messages);
  // Dining words inside advice ("Should I book dinner ahead?") must not
  // turn the turn into a restaurant-recommendation request.
  const adviceOnly =
    /\b(should i book|book (?:dinner|a table|ahead)|do i need (?:a )?reservation|dress code)\b/i.test(
      String(userQuery || ""),
    ) && !/\b(where|recommend|suggest|find)\b/i.test(String(userQuery || ""));
  if (!intent.isDining || adviceOnly) {
    return { applied: false, intent };
  }

  const curated = loadCuratedDiningFromDart(cityId || "orlando");
  const intelDining = diningHintsFromIntelligence(cityId, 30).map((h) =>
    applyDiningVenueFacts({
      id: h.id,
      title: h.title,
      category: "dining",
      location: h.location,
      description: h.description || "",
      moodTags: h.moodTags || [],
      source: h.source || "intelligence_verified",
      cityId,
    }),
  );

  // Client places are trusted only when they already match catalog or verified intel.
  const trustedDiningTitles = new Set(
    [...curated, ...intelDining]
      .map((p) => String(p.title || "").toLowerCase().trim())
      .filter(Boolean),
  );
  const clientDining = (context.places || [])
    .filter((p) => {
      const cat = String(p.category || "").toLowerCase();
      if (isNonRestaurant(p.title)) return false;
      const title = String(p.title || "").toLowerCase().trim();
      if (!trustedDiningTitles.has(title) && p.source !== "intelligence_verified") {
        return false;
      }
      if (p.source === "intelligence_verified" && !trustedDiningTitles.has(title)) {
        return false;
      }
      return (
        cat.includes("dining") ||
        cat.includes("restaurant") ||
        (p.moodTags || []).some((t) => /foodie|dining/.test(String(t)))
      );
    })
    .map((p) =>
      applyDiningVenueFacts({
        id: p.id,
        title: p.title,
        category: p.category || "dining",
        location: p.location,
        description: p.description || "",
        moodTags: p.moodTags || [],
        source:
          p.source === "intelligence_verified"
            ? "intelligence_verified"
            : "trusted_catalog",
        cityId,
      }),
    );

  const byId = new Map();
  for (const p of [...curated, ...intelDining, ...clientDining]) {
    if (!p?.title || isNonRestaurant(p.title) || isClosedOrStaleDiningName(p.title)) continue;
    if (isExcludedFromCustomerRecommendations(p.title, cityId, p)) continue;
    const eligibility = evaluateCustomerEligibility(p, {
      cityId,
      mealSlot: intent.mealSlot,
      cuisines: intent.cuisines,
      requestedCategory: "dining",
    });
    if (!eligibility.eligible) continue;
    if (!placeFitsDiningIntent(p, intent)) continue;
    if (intent.local && isNationalChain(p.title)) continue;
    const key = p.id || p.title.toLowerCase();
    if (!byId.has(key)) byId.set(key, p);
  }
  const pool = [...byId.values()];
  const mentioned = extractMentionedPlaceTitles(
    messages,
    pool.map((p) => p.title),
  );

  const ranked = pool
    .map((p) => ({
      place: p,
      score: scoreDiningCandidate(p, intent, mentioned),
    }))
    .sort((a, b) => b.score - a.score);

  const unused = ranked.filter((r) => !mentioned.has(r.place.title));
  const used = ranked.filter((r) => mentioned.has(r.place.title));
  const pickDiverse = (rows, cap) => {
    const selectedRows = [];
    const seenLoc = new Set();
    for (const r of rows) {
      const loc = String(r.place.location || "").toLowerCase();
      if (selectedRows.length >= cap) break;
      if (seenLoc.has(loc) && selectedRows.length < Math.min(8, cap)) continue;
      seenLoc.add(loc);
      selectedRows.push(r.place);
    }
    for (const r of rows) {
      if (selectedRows.length >= cap) break;
      if (!selectedRows.includes(r.place)) selectedRows.push(r.place);
    }
    return selectedRows;
  };
  // Keep a catalog majority so a small intelligence overlay cannot crowd out
  // trusted restaurants. Intel supplements; it does not replace the catalog.
  const catalogRanked = ranked.filter(
    (r) => r.place.source !== "intelligence_verified",
  );
  const intelRanked = ranked.filter(
    (r) => r.place.source === "intelligence_verified",
  );
  const intelCap = intent.local || intent.wantAlternatives ? 8 : 6;
  let selected;
  if (intent.wantAlternatives && unused.length >= 3) {
    const unusedCatalog = unused.filter(
      (r) => r.place.source !== "intelligence_verified",
    );
    const unusedIntel = unused.filter(
      (r) => r.place.source === "intelligence_verified",
    );
    selected = [
      ...pickDiverse(unusedCatalog, 14),
      ...pickDiverse(unusedIntel, intelCap),
    ].slice(0, 22);
  } else {
    selected = [
      ...pickDiverse(catalogRanked, 16),
      ...pickDiverse(intelRanked, intelCap),
    ].slice(0, 22);
  }

  const unusedCount = unused.length;
  const constrained =
    Boolean(intent.mealSlot) ||
    intent.cuisines.length > 0 ||
    intent.budget ||
    intent.family ||
    intent.local ||
    intent.romantic;
  const thin =
    selected.length < (constrained ? 2 : 6) ||
    (intent.wantAlternatives && unusedCount < 3);
  const deprioritized = [...mentioned];

  return {
    applied: true,
    intent,
    thinInventory: thin,
    deprioritizedTitles: deprioritized,
    diningCandidateCount: selected.length,
    places: selected.map((p) => ({
      id: p.id,
      title: p.title,
      category: "dining",
      location: p.location,
      description: p.description || "",
      moodTags: p.moodTags || [],
      source: p.source || "trusted_catalog",
      ...diningFactsForPrompt(p),
    })),
    verifiedIntelligencePlaces: intelDining
      .filter((p) => placeFitsDiningIntent(p, intent))
      .filter((p) => !(intent.wantAlternatives && mentioned.has(p.title)))
      .slice(0, 12)
      .map((p) => ({
        id: p.id,
        title: p.title,
        category: "dining",
        location: p.location,
        description: p.description || "",
        moodTags: p.moodTags || [],
        source: "intelligence_verified",
        ...diningFactsForPrompt(p),
      })),
    diningGuidance: {
      wantAlternatives: intent.wantAlternatives,
      mealSlot: intent.mealSlot,
      romantic: intent.romantic,
      family: intent.family,
      budget: intent.budget,
      local: intent.local,
      cuisines: intent.cuisines,
      deprioritizedTitles: deprioritized,
      thinInventory: thin,
      nearby: intent.nearby,
      note: thin
        ? "Verified unused dining options are scarce for this thread; recommend only from the provided lists and state limitations honestly — never invent venues or cuisine claims."
        : intent.wantAlternatives
          ? "Traveler asked for alternatives. Recommend ONLY from the Trusted catalog and Independently discovered verified lists below. Do NOT re-recommend titles listed as already discussed. Do not invent venues. Do not recommend Sanford RiverWalk or districts as restaurants."
          : "Prefer restaurants not already mentioned in this conversation. Do not recommend Sanford RiverWalk or other districts as a restaurant. Do not rotate irrelevant venues for variety.",
    },
  };
}

export function diningSystemPromptAddendum(diningGuidance) {
  if (!diningGuidance) return [];
  const lines = [
    "",
    "DINING RECOMMENDATION RULES (mandatory for this turn):",
    "Recommend specific restaurants only from the Trusted catalog / Independently discovered lists below — those lists have been expanded for dining.",
    "Never recommend Sanford RiverWalk, parks, or shopping districts as a restaurant. Those are areas, not dining venues.",
    "Previously recommended places in this conversation must be deprioritized when the traveler asks for fresh ideas, alternatives, or something else — unless they explicitly ask for that place again.",
    "Do not randomly rotate irrelevant businesses merely to create variety. Match cuisine, meal, budget, romantic/family, and local preference from the traveler's ask.",
    "Recommend only venues whose listed cuisine, meal period, price band, and operating status fit the ask. If a venue is dinner-only, do not offer it for breakfast or lunch.",
    "Never invent cuisine, hours, prices, atmosphere, or operating status. Use only the facts attached to each listed venue.",
    "Do not recommend closed, relocated-under-an-old-name, or rebranded restaurants. Luma on Park, SOCO, DOVECOTE, and The Boheme are not current recommendable names.",
    "East End Market is a food hall, not a restaurant. Use it only when breakfast, brunch, family, budget, or local grazing is the ask, and say it is a market.",
    "If the traveler asks for nearby restaurants and no location is provided, do not claim proximity.",
    "Offer 2–3 distinct restaurants with a one-line why for each. If fewer verified matches exist, recommend the verified matches and say the verified list is limited.",
    "A dining recommendation ask should receive restaurant recommendations from the lists. Do not answer with only a clarifying question.",
    "If a listed venue has limited days or meal periods, say so. Se7en Bites is closed Monday–Wednesday. DOMU is ramen with weekend brunch, not a sushi restaurant and not weekday breakfast. Homecomin', Ravenous Pig, Maxine's, and Osprey brunch is weekend or limited-day service.",
    "Do not claim prices are cheap, affordable, or budget-friendly unless that price band is attached to the venue.",
    "Independently discovered verified restaurants are eligible recommendations when they match the traveler's ask. Do not omit a verified restaurant solely because it is newly discovered.",
    "CRITICAL: Never invent restaurant names. If unused verified restaurants in the lists are scarce, say so honestly and refine by cuisine or neighborhood — do not fabricate venues.",
  ];
  if (diningGuidance.nearby) {
    lines.push(
      "Nearby ask: traveler location was not provided. Recommend Orlando-area restaurants without claiming they are nearby.",
    );
  }
  if (diningGuidance.deprioritizedTitles?.length) {
    lines.push(
      `Already discussed this conversation (deprioritize unless re-requested): ${diningGuidance.deprioritizedTitles.join(", ")}.`,
    );
  }
  if (diningGuidance.mealSlot) {
    lines.push(`Meal focus: ${diningGuidance.mealSlot}.`);
  }
  if (diningGuidance.cuisines?.length) {
    lines.push(`Cuisine focus: ${diningGuidance.cuisines.join(", ")}.`);
  }
  if (diningGuidance.romantic) lines.push("Prefer romantic / intimate dining.");
  if (diningGuidance.family) lines.push("Prefer family-friendly dining.");
  if (diningGuidance.budget) lines.push("Prefer approachable / budget-friendly dining.");
  if (diningGuidance.local) lines.push("Prefer local favorites over tourist corridors.");
  if (diningGuidance.thinInventory && diningGuidance.note) {
    lines.push(diningGuidance.note);
  }
  return lines;
}
