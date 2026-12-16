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

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(__dirname, "../../../..");

const DINING_INTENT_RE =
  /\b(restaurant|restaurants|dining|dinner|lunch|brunch|breakfast|eat|eats|food|cuisine|romantic dinner|date night|steakhouse|sushi|italian|mexican|thai|indian|chinese|seafood|cafe|café|bistro|tavern|where (?:should|can|to) (?:we |i )?(?:eat|dine)|something to eat|foodie|reservations?)\b/i;

const ALTERNATIVES_RE =
  /\b(something else|alternatives?|another (?:option|place|spot)|different (?:restaurant|place|spot)|other (?:options?|places?|restaurants?)|not (?:that|the same)|besides (?:those|that)|fresh (?:ideas?|suggestions?)|more options|not .*again)\b/i;

const MEAL_SLOT_RE = {
  breakfast: /\b(breakfast|brunch|morning (?:meal|coffee))\b/i,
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
  [/turkish/i, "turkish"],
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
]);

let _diningCache = null;

function loadCuratedDiningFromDart() {
  if (_diningCache) return _diningCache;
  const dartPath = path.join(REPO, "lib", "data", "curated_places_dining.dart");
  if (!fs.existsSync(dartPath)) {
    _diningCache = [];
    return _diningCache;
  }
  const src = fs.readFileSync(dartPath, "utf8");
  const places = [];
  const blocks = src.split(/LuxPlace\(/).slice(1);
  for (const block of blocks) {
    const id = block.match(/\bid:\s*'([^']+)'/)?.[1];
    const title = block
      .match(/\btitle:\s*'((?:\\'|[^'])*)'/)?.[1]
      ?.replace(/\\'/g, "'");
    const location = block
      .match(/\blocation:\s*'((?:\\'|[^'])*)'/)?.[1]
      ?.replace(/\\'/g, "'");
    const description = block
      .match(/\bdescription:\s*'((?:\\'|[^'])*)'/)?.[1]
      ?.replace(/\\'/g, "'");
    const moodRaw = block.match(/\bmoodTags:\s*\[([^\]]*)\]/)?.[1] || "";
    const moodTags = [...moodRaw.matchAll(/'([^']+)'/g)].map((x) => x[1]);
    const lat = Number(block.match(/\blatitude:\s*([-0-9.]+)/)?.[1] || NaN);
    const lng = Number(block.match(/\blongitude:\s*([-0-9.]+)/)?.[1] || NaN);
    if (!id || !title) continue;
    places.push({
      id,
      title,
      category: "dining",
      location: location || "Orlando, FL",
      description: description || "",
      moodTags,
      lat: Number.isFinite(lat) ? lat : null,
      lng: Number.isFinite(lng) ? lng : null,
      source: "trusted_catalog",
      cityId: "orlando",
    });
  }
  _diningCache = places;
  return places;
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
  if (intent.cuisines.length) {
    for (const c of intent.cuisines) {
      if (blob.includes(c) || title.toLowerCase().includes(c)) score += 20;
    }
  }
  if (intent.mealSlot === "breakfast" && /brunch|breakfast|coffee|morning/.test(blob)) {
    score += 8;
  }
  if (intent.mealSlot === "dinner" && (tags.includes("romantic") || tags.includes("luxury"))) {
    score += 6;
  }
  // Prefer real restaurants over markets/halls. East End Market was over-recommended
  // for general dining; keep a soft preference only for explicit budget/breakfast.
  if (/\bmarket\b|\bfood hall\b|east end market/.test(blob)) {
    score -= intent.budget || intent.mealSlot === "breakfast" ? 12 : 40;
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
    if (isNonRestaurant(title)) return false;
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
  if (!intent.isDining) {
    return { applied: false, intent };
  }

  const curated =
    cityId === "orlando" || !cityId
      ? loadCuratedDiningFromDart()
      : loadCuratedDiningFromDart().filter((p) => p.cityId === cityId);
  const intelDining = diningHintsFromIntelligence(cityId, 30).map((h) => ({
    id: h.id,
    title: h.title,
    category: "dining",
    location: h.location,
    description: "",
    moodTags: h.moodTags || [],
    source: h.source || "intelligence_verified",
    cityId,
  }));

  // Keep any client dining places that aren't non-restaurants.
  const clientDining = (context.places || [])
    .filter((p) => {
      const cat = String(p.category || "").toLowerCase();
      if (isNonRestaurant(p.title)) return false;
      return (
        cat.includes("dining") ||
        cat.includes("restaurant") ||
        (p.moodTags || []).some((t) => /foodie|dining/.test(String(t)))
      );
    })
    .map((p) => ({
      id: p.id,
      title: p.title,
      category: p.category || "dining",
      location: p.location,
      description: p.description || "",
      moodTags: p.moodTags || [],
      source: p.source || "trusted_catalog",
      cityId,
    }));

  const byId = new Map();
  for (const p of [...curated, ...intelDining, ...clientDining]) {
    if (!p?.title || isNonRestaurant(p.title)) continue;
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
  // On "something else" / alternatives: surface unused verified titles first and
  // omit already-discussed ones from the primary catalog so the model cannot
  // re-loop Prato / East End when fresher verified options remain.
  let selected;
  if (intent.wantAlternatives && unused.length >= 3) {
    selected = unused.slice(0, 22).map((r) => r.place);
  } else {
    selected = ranked.slice(0, Math.max(22, Math.min(pool.length, 22))).map(
      (r) => r.place,
    );
  }

  const unusedCount = unused.length;
  const thin = selected.length < 6 || (intent.wantAlternatives && unusedCount < 3);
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
      moodTags: p.moodTags || [],
      source:
        p.source === "intelligence_verified"
          ? "trusted_catalog"
          : p.source || "trusted_catalog",
    })),
    verifiedIntelligencePlaces: intelDining
      .filter((p) => !(intent.wantAlternatives && mentioned.has(p.title)))
      .slice(0, 12)
      .map((p) => ({
        id: p.id,
        title: p.title,
        category: "dining",
        location: p.location,
        moodTags: p.moodTags || [],
        source: "intelligence_verified",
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
      note: thin
        ? "Verified unused dining options are scarce for this thread; recommend only from the provided lists and state limitations honestly — never invent venues."
        : intent.wantAlternatives
          ? "Traveler asked for alternatives. Recommend ONLY from the Trusted catalog below. Do NOT re-recommend titles listed as already discussed. Do not invent venues. Do not recommend Sanford RiverWalk or districts as restaurants."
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
    "Offer 2–3 distinct restaurants with a one-line why for each. Vary geography within the destination when possible.",
    "CRITICAL: Never invent restaurant names. If unused verified restaurants in the lists are scarce, say so honestly and refine by cuisine or neighborhood — do not fabricate venues.",
  ];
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
