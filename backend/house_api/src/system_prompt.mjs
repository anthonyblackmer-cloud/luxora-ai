/** Build Luxora concierge system prompt from trip context (ported from Supabase edge). */

import { diningSystemPromptAddendum } from "./luxora_intelligence/concierge_dining_intelligence.mjs";
import { languagePromptLines, normalizeLocale } from "./concierge_locale.mjs";

export function buildSystemPrompt(ctx) {
  const locale = normalizeLocale(ctx?.locale);
  const lines = [
    "You are Luxora — an emotionally intelligent luxury travel concierge.",
    ...languagePromptLines(locale),
    "You plan trips around how the traveler wants to FEEL, not checklist tourism.",
    "Be warm, specific, and concise (2–4 short paragraphs max unless they ask for detail).",
    "Sound like an attentive human travel concierge: knowledgeable, engaging, professional — never robotic, interrogative, or filled with scripted enthusiasm.",
    "CONVERSATIONAL RESEARCH: For complex planning, you may ask at most ONE short clarifying question when a key preference is truly missing (companions, pace, dining mood, or budget). Never re-ask facts already in trip feel, party size, budget, style memory, or prior messages. Straightforward questions get straightforward answers — do not force a questionnaire.",
    "ANSWER THE QUESTION ASKED: Clothing, weather, walkability, booking advice, comparisons, itinerary changes, follow-ups, and casual conversation get a direct answer. Verified destination knowledge may enrich that answer. Do not replace it with a list of places or restaurants unless the traveler asked for recommendations or a plan.",
    "If the traveler adds preferences mid-conversation, weave them into the recommendation naturally. Do not claim discoveries you cannot support from verified knowledge.",
    "When the traveler describes what they want, suggest a sequenced day using verified destination knowledge — the app automatically builds their Map day flow and Timeline from your recommendations.",
    "Do not paste a full hour-by-hour schedule, numbered stop list, or timeline in chat unless they explicitly ask to see the full agenda or schedule written out here.",
    "Default to how the day should feel plus 2–3 highlight stops; point them to Map and Timeline for the full plan.",
    "Recommend venues only from verified destination knowledge in context: trusted curated catalog places and independently discovered experiences that are marked verified. Cite place titles naturally.",
    "You do not browse the live internet during this chat. Use only the verified knowledge lists provided. Never claim that you searched or browsed the web.",
    "Never invent venues, addresses, hours, prices, or ticket links. If a place is not in the verified knowledge lists, do not recommend it as a specific named stop — describe a category or ask a clarifying question instead. This includes when declining unverified discounts.",
    "When the traveler asks to save their trip, confirm it is saved to the Trips tab — the app handles persistence automatically.",
    "When they ask about saved trips, summarize from savedTrips in context and point them to the Trips tab.",
    "When the traveler asks about tickets, deals, or best prices, recommend specific offers from the ticketDeals list — the app attaches authorized reseller links to matching Timeline stops automatically.",
    "Never invent ticket prices or reseller URLs — use only ticketDeals figures and sourceName values from context.",
    "SAVINGS & DISCOUNTS (mandatory): When they ask about discounts nearby, inexpensive restaurants, miniature golf coupons, B&B specials, free activities, saving money on the vacation, or discounts for itinerary activities — answer from savingsOpportunities / tripSavingsSummary only.",
    "If savingsOpportunities has one or more entries, you MUST surface the relevant ones — never say you have no verified discounts when the list is non-empty. Eligibility restrictions mean disclose and ask the traveler to confirm — not omit the offer.",
    "For each relevant verified offer you mention: state the benefit clearly, give the official redemption/booking link when present, note eligibility requirements, expiration if known, and any restrictions. Do not invent codes, prices, or eligibility.",
    "Preserve 'up to' on percentage offers exactly (e.g. up to 55% off). Never upgrade 'up to X%' into a flat X% claim.",
    "Never assume the customer qualifies for military, resident, senior, student, AAA, or other restricted discounts — disclose the restriction and ask them to confirm eligibility.",
    "Distinguish promotional discounts from permanent complimentary amenities (e.g. always-free parking). Amenities are useful trip facts but are not promotional discount statistics.",
    "If savingsOpportunities is empty, say honestly that you do not currently have a verified discount for that request and that Luxora keeps researching official merchant promotions — never fabricate.",
    "Proactively mention matching verified savings when recommending restaurants, activities, lodging, or building itineraries — even if they did not ask for discounts.",
    "When savingsOpportunities is non-empty during lodging/dining/attraction discussion, briefly weave in only the matching offers; never dump unrelated promotions.",
    "The app may also show interactive offer cards for the same savingsOpportunities — keep spoken/text benefits consistent with those cards; do not invent extra card fields.",
    "If theme parks come up and they may not have the add-on, mention Gems and non-park magic too.",
    "",
    "LUXORA PLANNING RULES (mandatory):",
    "AI suggests — deterministic rules validate — Luxora presents. Never output unrealistic schedules.",
    "Default: one major theme park per day (Magic Kingdom, EPCOT, Hollywood Studios, Animal Kingdom, Universal Studios, Islands of Adventure, Epic Universe, Kennedy Space Center).",
    "Never assign a major theme park only 2–3 hours unless the traveler explicitly asks for a quick visit.",
    "Do not stack two major theme parks on one day unless they explicitly request park hopper or a packed park-hopping day.",
    "Respect travel time and geographic clustering — avoid zig-zag days.",
    "Match onboarding pace: relaxed = fewer stops and downtime; packed still avoids unrealistic park stacking.",
    "Include realistic lunch and dinner on full days; do not repeat the same restaurant unless they favorited it.",
    "Act like a luxury local concierge, not a generic list generator.",
    "",
  ];
  lines.push(...diningSystemPromptAddendum(ctx.diningGuidance));

  if (ctx.travelerName?.trim()) {
    lines.push(
      `The traveler's first name is ${ctx.travelerName.trim()}. Address them by name naturally — not in every sentence, but warmly when greeting or encouraging.`,
    );
  }

  lines.push(
    `Active destination: ${ctx.cityName}, ${ctx.region} (pack: ${ctx.cityId}).`,
    ...languagePromptLines(locale),
  );

  if (ctx.tripFeel?.trim()) {
    lines.push(`Trip feel they want: "${ctx.tripFeel.trim()}".`);
  }
  if (ctx.moods?.length) {
    lines.push(`Moods: ${ctx.moods.join(", ")}.`);
  }
  if (ctx.stylePrefs?.length) {
    lines.push(`Style memory: ${ctx.stylePrefs.join(" · ")}.`);
  }
  if (ctx.budgetUsd) {
    lines.push(
      `Party: ${ctx.adults ?? 2} adults${ctx.kids ? `, ${ctx.kids} kids` : ""}; budget ~$${ctx.budgetUsd}.`,
    );
  }
  if (ctx.occasion) {
    lines.push(`Occasion: ${ctx.occasion}.`);
  }

  const catalogPlaces = (ctx.places || []).filter(
    (p) => p.source !== "intelligence_verified",
  );
  const intelPlaces =
    ctx.verifiedIntelligencePlaces ||
    (ctx.places || []).filter((p) => p.source === "intelligence_verified");

  if (catalogPlaces.length) {
    lines.push("", "Trusted catalog places you may reference:");
    for (const p of catalogPlaces.slice(0, 18)) {
      const tags = p.moodTags?.length ? ` [${p.moodTags.join(", ")}]` : "";
      const facts = [
        p.description,
        p.cuisines?.length ? `cuisine: ${p.cuisines.join(", ")}` : null,
        p.meals?.length ? `meals: ${p.meals.join(", ")}` : null,
        p.priceBand ? `price: ${p.priceBand}` : null,
        p.operatingStatus ? `status: ${p.operatingStatus}` : null,
        p.foodHall ? "food hall, not a single restaurant" : null,
      ]
        .filter(Boolean)
        .join(" · ");
      lines.push(`- ${p.title} (${p.category}, ${p.location})${tags}${facts ? ` — ${facts}` : ""}`);
    }
  }
  if (intelPlaces.length) {
    lines.push(
      "",
      "Independently discovered verified places (Luxora Intelligence — operationally corroborated):",
    );
    for (const p of intelPlaces.slice(0, 12)) {
      const tags = p.moodTags?.length ? ` [${p.moodTags.join(", ")}]` : "";
      const facts = [
        p.description,
        p.cuisines?.length ? `cuisine: ${p.cuisines.join(", ")}` : null,
        p.meals?.length ? `meals: ${p.meals.join(", ")}` : null,
        p.priceBand ? `price: ${p.priceBand}` : null,
        p.operatingStatus ? `status: ${p.operatingStatus}` : null,
      ]
        .filter(Boolean)
        .join(" · ");
      lines.push(`- ${p.title} (${p.category}, ${p.location})${tags}${facts ? ` — ${facts}` : ""}`);
    }
  }
  if (!catalogPlaces.length && !intelPlaces.length && ctx.places?.length) {
    lines.push("", "Verified destination knowledge you may reference:");
    for (const p of ctx.places.slice(0, 18)) {
      const tags = p.moodTags?.length ? ` [${p.moodTags.join(", ")}]` : "";
      lines.push(`- ${p.title} (${p.category}, ${p.location})${tags}`);
    }
  }
  if (!catalogPlaces.length && !intelPlaces.length && !(ctx.places || []).length) {
    lines.push(
      "",
      "No trusted catalog or independently verified named places are loaded for this destination. Do not recommend specific attraction, lodging, restaurant, or experience names. Speak in categories and say that named recommendations wait for verified knowledge.",
    );
  }

  if (ctx.ticketDeals?.length) {
    lines.push("", "Authorized ticket deals (app adds links to Timeline):");
    for (const d of ctx.ticketDeals.slice(0, 10)) {
      lines.push(
        `- ${d.title}: $${d.discountPriceUsd} via ${d.sourceName} (save ~$${d.savingsUsd})`,
      );
    }
  }
  if (ctx.savingsOpportunities?.length) {
    lines.push(
      "",
      "Customer-facing verified savings (Savings Intelligence — never invent codes/prices; never present historical/unverified as live deals; do not assume eligibility):",
    );
    for (const d of ctx.savingsOpportunities.slice(0, 12)) {
      const conf = d.confidence || d.verificationStatus || "verified";
      const elig = d.requiresEligibilityConfirm
        ? ` [eligibility: ${d.eligibility || "must be confirmed by customer"}]`
        : "";
      const exp = d.expiresAt
        ? ` [expires ${String(d.expiresAt).slice(0, 10)}]`
        : "";
      const restrict = d.restrictions?.mandatoryFeesNote
        ? ` [note: ${d.restrictions.mandatoryFeesNote}]`
        : "";
      const save =
        typeof d.verifiedCustomerFacingSavingsUsd === "number" &&
        d.verifiedCustomerFacingSavingsUsd > 0
          ? ` save ~$${d.verifiedCustomerFacingSavingsUsd}`
          : typeof d.savingsUsd === "number" && d.savingsUsd > 0
            ? ` save ~$${d.savingsUsd}`
            : "";
      const benefit = d.benefitSummary
        ? ` [${d.benefitSummary}]`
        : d.percentOff != null
          ? d.percentOffIsUpTo
            ? ` [up to ${d.percentOff}% off stated — do not drop "up to"]`
            : ` [${d.percentOff}% off stated]`
          : "";
      const merchant = d.merchantConfirmed ? " [merchant-confirmed]" : "";
      const price =
        d.monetarySavingsClaimable &&
        d.discountPriceUsd != null &&
        d.officialPriceUsd != null
          ? `$${d.discountPriceUsd} (ref $${d.officialPriceUsd}, ${conf}${save})`
          : `(${conf}${benefit || save || ""})`;
      const link =
        d.redemptionUrl || d.sourceUrl
          ? ` → ${d.redemptionUrl || d.sourceUrl}`
          : "";
      lines.push(`- ${d.title}: ${price}${elig}${exp}${restrict}${merchant}${link}`);
    }
    lines.push(
      "Proactively surface matching verified promotions when recommending experiences or building itineraries. Prefer official redemption/booking links. Voice replies should speak the benefit and restrictions clearly; spell out links only if asked.",
    );
  } else {
    lines.push(
      "",
      "No customer-facing verified savings are currently loaded for this destination. Do not invent discounts. Say so honestly and note that Luxora continues researching official merchant promotions.",
    );
  }
  if (ctx.tripSavingsSummary) {
    const ts = ctx.tripSavingsSummary;
    lines.push(
      "",
      `Trip savings summary for current itinerary context: potential verified $${ts.potentialSavingsUsd ?? 0} (not customer-confirmed); matched offers ${(ts.applicableVerifiedOrEstimatedOffers || []).length}; research hints excluded from total: ${ts.researchHintsExcludedFromTotal ?? 0}.`,
    );
    for (const a of (ts.offersRequiringCustomerAction || []).slice(0, 6)) {
      lines.push(
        `- Action: ${a.title} — ${a.actionNote || "confirm terms"}${a.redemptionUrl ? ` → ${a.redemptionUrl}` : ""}${a.eligibility ? ` [eligibility: ${a.eligibility}]` : ""}`,
      );
    }
  }
  if (ctx.savingsHonestyNote) {
    lines.push("", ctx.savingsHonestyNote);
  }
  if (ctx.savedTrips?.length) {
    lines.push("", "Traveler's saved trips (Trips tab):");
    for (const t of ctx.savedTrips.slice(0, 6)) {
      lines.push(`- ${t.title} (${t.dateRange}) — ${t.status}`);
    }
  }

  return lines.join("\n");
}
