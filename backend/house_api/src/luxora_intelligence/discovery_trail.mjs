/**
 * Follow the discovery trail — related restaurants, attractions, neighborhoods.
 * Deduplicate; prevent uncontrolled crawling (bounded related candidates per cycle).
 */
import { isChromeCandidate, looksLikePlaceName } from "./candidate_quality.mjs";
import { isInExistingCatalog } from "./catalog_index.mjs";

const MAX_RELATED_PER_ANCHOR = 6;
const MAX_TRAIL_PER_CYCLE = 18;

/** Extract related place-like phrases near an anchor mention in HTML. */
export function extractRelatedMentions(html, anchorName, limit = MAX_RELATED_PER_ANCHOR) {
  if (!html || !anchorName) return [];
  const plain = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");
  const idx = plain.toLowerCase().indexOf(anchorName.toLowerCase().slice(0, 24));
  if (idx < 0) return [];
  const window = plain.slice(Math.max(0, idx - 400), idx + 800);
  const candidates = [];
  // Simple proper-noun-ish sequences
  for (const m of window.matchAll(
    /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,4}(?:\s+(?:Park|Garden|Market|Museum|Cafe|Café|Grill|Kitchen|Springs|Trail|Theatre|Theater|Brewery|Bistro))?)\b/g,
  )) {
    const t = m[1].trim();
    if (t.toLowerCase() === anchorName.toLowerCase()) continue;
    if (isChromeCandidate(t) || !looksLikePlaceName(t)) continue;
    if (t.length < 8 || t.length > 60) continue;
    if (!candidates.includes(t)) candidates.push(t);
    if (candidates.length >= limit) break;
  }
  return candidates;
}

export function buildTrailCandidates(anchors, { cityId } = {}) {
  const out = [];
  const seen = new Set();
  for (const a of anchors || []) {
    for (const name of a.related || []) {
      const key = name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        name,
        category: "discovery_candidate",
        source: "discovery_trail",
        discoveryOrigin: "discovery_trail",
        trailFrom: a.name,
        cityId,
        status: "discovered",
        lifecycle: "discovered",
        outsideExistingCatalog: !isInExistingCatalog(name),
        confidence: "candidate_unverified",
        operationalFactsVerified: false,
        whySpecial: null,
        bestFor: [],
        notIdealFor: [],
        note: `Related mention near ${a.name} — requires corroboration before recommendation`,
        evidence: [
          {
            kind: "discovery_trail",
            anchor: a.name,
            url: a.url || null,
            atUtc: new Date().toISOString(),
          },
        ],
      });
      if (out.length >= MAX_TRAIL_PER_CYCLE) return out;
    }
  }
  return out;
}

export function dedupeExperienceName(name, existingNames = []) {
  const n = String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  return existingNames.some((e) => {
    const x = String(e || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
    return x === n || (n.length > 10 && x.includes(n)) || (x.length > 10 && n.includes(x));
  });
}
