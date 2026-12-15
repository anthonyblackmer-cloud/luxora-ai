/**
 * Filter discovery noise (nav chrome, CTAs) from real experience candidates.
 */

const CHROME_RE =
  /^(things to do|this season|start planning|stay (&|and|&amp;) save|explore by interest|interactive map|win a trip|report a problem|public safety|trash|recycling|parking|transportation|building|development|parks (&|and|&amp;) the environment|who should visit|holly jolly|cookie|subscribe|sign in|privacy|menu|search|home|about us|contact|newsletter|book now|shop|cart|login|log in|data title|nights of lights|breaking news|latest news|read more|see all|view all|jump to content|see also|external links|further reading|works cited|references|notes|bibliography|sister city|sister cities|notable (people|residents)|print media|places of interest|get around|stay safe|go next|understand|get in|by plane|by train|by car|by bus|eat|drink|sleep|buy|connect|cope|respect|talk|history|demographics|geography|climate|government|economy|education|media|sports|health care|pre-?columbian era|colonial era|united states of america|new zealand|\d{4} census|\d+(st|nd|rd|th) century)$/i;

const CHROME_CONTAINS_RE =
  /\b(cookie|subscribe|sign[- ]?in|privacy policy|terms of use|accessibility statement|skip to content|jump to content|javascript|enable cookies|breaking news|external links|see also|further reading|works cited|sister cit)\b/i;

export function isChromeCandidate(title) {
  const t = String(title || "").replace(/\s+/g, " ").trim();
  if (t.length < 8 || t.length > 90) return true;
  if (CHROME_RE.test(t)) return true;
  if (CHROME_CONTAINS_RE.test(t)) return true;
  if (/^_[a-z0-9_]+_$/.test(t)) return true;
  // All-generic marketing CTA
  if (/^(discover|explore|plan|book|learn more)\b/i.test(t) && t.split(/\s+/).length <= 3)
    return true;
  return false;
}

/** Prefer titles that look like named places / experiences. */
export function looksLikePlaceName(title) {
  const t = String(title || "").trim();
  if (isChromeCandidate(t)) return false;
  // Has a proper noun-ish token or place suffix
  if (
    /\b(park|garden|museum|market|springs?|trail|theater|theatre|gallery|zoo|aquarium|pier|beach|village|district|tower|farm|orchard|winery|brewery|cafe|café|restaurant|bistro|hotel|inn|resort|tour|boat|kayak|spa)\b/i.test(
      t,
    )
  ) {
    return true;
  }
  // Multi-word capitalized-ish (from HTML text)
  const words = t.split(/\s+/);
  if (words.length >= 2 && words.length <= 8) return true;
  return false;
}

export function classifyCandidateStatus(exp) {
  if (!exp) return "unknown";
  if (exp.status) return exp.status;
  if (exp.rejected === true) return "rejected";
  if (exp.itineraryReady === true || exp.confidence === "itinerary_ready")
    return "itinerary_ready";
  if (exp.operationalFactsVerified === true) return "verified";
  if (exp.confidence === "awaiting_corroboration") return "awaiting_corroboration";
  if (exp.source === "discovery" || exp.category === "discovery_candidate")
    return "discovered";
  return "discovered";
}
