/**
 * Concierge must answer the question the traveler asked.
 * Verified place knowledge may enrich an answer. It must not replace advice,
 * comparisons, itinerary edits, or casual conversation with a place list.
 */

const ADVICE_RE =
  /\b(what should i wear|what to wear|what do i wear|walkable|should i book|book (?:dinner|a table|ahead)|reservation(?:s)? (?:needed|required)|do i need (?:a )?reservation|dress code|is it (?:safe|worth|necessary|ok|okay)|how (?:far|long|much|late)|compare|versus|\bvs\.?\b|thank you|thanks)\b/i;

const RECOMMEND_RE =
  /\b(recommend|suggest|where should|where can|where to|find (?:me |us )|best |options?|somewhere|quiet place|things to do|restaurants?|places? to|discover|what (?:restaurants|to do)|lunch|dinner|brunch)\b/i;

const AGENDA_AUTHORIZE_RE =
  /\b(plan (?:a|an|my|our)|build (?:a|my)|create (?:a|my)|make (?:me )?(?:a |an )?(?:day|itinerary)|schedule (?:a|my)|itinerary|add .{0,24}(agenda|timeline|my day|the map))\b/i;

export function conciergeUserAuthorizesAgenda(query) {
  return AGENDA_AUTHORIZE_RE.test(String(query || "").trim());
}

export function conciergeAsksForRecommendations(query) {
  const q = String(query || "").trim();
  if (!q) return false;
  if (ADVICE_RE.test(q) && !/\b(where|recommend|suggest|find)\b/i.test(q)) {
    return false;
  }
  return RECOMMEND_RE.test(q);
}

export function conciergeIntentInstruction(query) {
  const q = String(query || "").trim();
  if (conciergeUserAuthorizesAgenda(q)) {
    return (
      "The traveler asked to build or change their itinerary/agenda. " +
      "You may describe schedule changes that sync to Map/Timeline. " +
      "Name venues only from verified knowledge lists."
    );
  }
  if (conciergeAsksForRecommendations(q)) {
    return (
      "The traveler asked for recommendations or options — not necessarily a full itinerary. " +
      "Answer in conversational, voice-friendly detail: what you suggest, why it fits, and offer " +
      "directions or adding a pick to their agenda if they want. " +
      "Do NOT claim you updated the map/timeline unless they explicitly authorized planning. " +
      "If they name a city or neighborhood, honor that location over any other saved destination. " +
      "Name venues only from the verified knowledge lists."
    );
  }
  return (
    "The traveler asked a question that is not a request for a place list. " +
    "Answer that question directly and specifically. " +
    "Verified knowledge may support the answer when it helps. " +
    "Do not replace the answer with attractions, restaurants, or a list of places."
  );
}

export function adviceInventRetryInstruction(invented, rawLocaleName) {
  return (
    `Those sentences named places that are not in Luxora verified knowledge (${invented.join(", ")}). ` +
    "Answer the traveler's original question again. " +
    "Do not recommend unverified venue names. " +
    "Do not replace the answer with a list of places. " +
    `Write the entire reply in ${rawLocaleName}.`
  );
}
