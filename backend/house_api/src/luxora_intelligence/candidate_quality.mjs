/**
 * Filter discovery noise (nav chrome, CTAs) from real experience candidates.
 */

const CHROME_RE =
  /^(things to do|this season|start planning|stay (&|and|&amp;) save|explore by interest|interactive map|win a trip|report a problem|public safety|trash|recycling|parking|transportation|building|development|parks (&|and|&amp;) the environment|who should visit|holly jolly|cookie|subscribe|sign in|privacy|menu|search|home|about us|contact|newsletter|book now|shop|cart|login|log in|data title|nights of lights|breaking news|latest news|read more|see all|view all|jump to content|see also|external links|further reading|works cited|references|notes|bibliography|sister city|sister cities|notable (people|residents)|print media|places of interest|get around|stay safe|go next|understand|get in|by plane|by train|by car|by bus|eat|drink|sleep|buy|connect|cope|respect|talk|history|demographics|geography|climate|government|economy|education|media|sports|health care|pre-?columbian era|colonial era|united states of america|new zealand|\d{4} census|\d+(st|nd|rd|th) century|actions read edit view|best of orlando|current events|family fun)$/i;

const CHROME_CONTAINS_RE =
  /\b(cookie|subscribe|sign[- ]?in|privacy policy|terms of use|accessibility statement|skip to content|jump to content|javascript|enable cookies|breaking news|external links|see also|further reading|works cited|sister cit|read edit view|edit this page)\b/i;

const GENERIC_HEADING_RE =
  /^(best of|top \d+|this week|this weekend|upcoming|featured|popular|related|more from|you may also|plan your|getting here|visitor info|office hours|staff directory|about\b|advertise|alerts|architecture|animals|attractions|boroughs|also happening|adult education|latest |discover the |new .+ restaurants|arts\s*(&|and|\+)\s*(entertainment|culture)|be social|follow us|connect with)\b/i;

const GENERIC_SINGLETON_RE =
  /^(about|alerts|advertise|architecture|animals|attractions|boroughs|restaurant|restaurants|brewery|dining|lodging|hotels|rooms|room|amenities|waterparks|water parks|events|news|more|home|search|food|food drink|shopping|museums|pizza|seafood|romance|other|theatres|palaces|politics|offices|splurge|photos|gallery|national news|see the city|home page|paranormal activities|food drink photos|health|careers|tickets|contents|see|orientation|downtown|golf|tennis|venues|american|brazilian|peruvian|mexican|italian|chinese|japanese|thai|indian|specials|weather|hours|contact)$/i;

function decodeTitle(title) {
  return String(title || "")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, "&")
    .replace(/&ndash;/g, "-")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function isChromeCandidate(title) {
  const t = decodeTitle(title).replace(/_/g, " ").replace(/\s+/g, " ").trim();
  if (t.length < 3 || t.length > 90) return true;
  if (/^\d/.test(t)) return true;
  if (CHROME_RE.test(t)) return true;
  if (CHROME_CONTAINS_RE.test(t)) return true;
  if (GENERIC_HEADING_RE.test(t)) return true;
  if (GENERIC_SINGLETON_RE.test(t)) return true;
  if (/^food\s*(\+|and|&)\s*drink$/i.test(t) || /^food\s*(&|and)\s*dining$/i.test(t)) return true;
  if (/:/.test(t) && t.split(/\s+/).length >= 5) return true;
  if (/\b(and more|things to do|reviews|happenings)\b/i.test(t)) return true;
  if (/^_[a-z0-9_]+_$/.test(t)) return true;
  if (/^\{\{/.test(t) || /data\.title/i.test(t)) return true;
  if (/footer|quick links|site map|skip to main/i.test(t)) return true;
  if (/^(local flavors|local favourites|local favorites)$/i.test(t)) return true;
  if (/\b(food \+ drink photos|restaurant row|sentinel restaurants|michelin guide|restaurants,? food|local news|feels like|accessibility|toolbar|high contrast|grayscale|increase text|decrease text|wine list|utility billing|high school sports|youtube)\b/i.test(t))
    return true;
  if (/^(deutsch|italiano|nederlands|polski|svenska|english|español|francais|français|page|discussion|read|africa|europe|asia|business|close search)$/i.test(t))
    return true;
  if (isNavigationChromeLabel(t)) return true;
  if (/\b(politics|government|insider'?s guide|top restaurants|new restaurants|arts\s*\/?\s*culture|michelin|sponsored content|tell your story|brand studio)\b/i.test(t))
    return true;
  if (
    /\b(drinking|nightlife|golf courses|parks playgrounds|tennis center|business directory|all businesses|add your event|download as pdf|wikimedia commons|commons gallery|shortened url|light background|links underline|things to enjoy|city life|local notables|orlando area news|weekly events|north america|south america|central america|middle east|united states|inland florida|abortion rights)\b/i.test(
      t,
    )
  )
    return true;
  if (/^(bite into|7 more|\d+ more)\b/i.test(t)) return true;
  if (/\bdining$/i.test(t) && !/\b(restaurant|cafe|café|grill|kitchen|bistro)\b/i.test(t))
    return true;
  if (
    /\b(private dining|make a reservation|for reservations|please call|hours of operation|purchase tickets|buy tickets|our chefs?|contact us|email us|exclusive deals|when you visit|stay connected|testimonials|unique event venue|more than a museum|please see the|magical dining|receive our|sign up|unsubscribe|sitemap|facebook|twitter|instagram)\b/i.test(
      t,
    )
  )
    return true;
  const navWords = t.split(/\s+/);
  if (
    navWords.length <= 4 &&
    navWords.every((w) =>
      /^(buy|tickets?|email|us|our|chefs?|sign|up|for|specials|sitemap|facebook|twitter|instagram|unsubscribe|play|medicare|policies|consulates|budget|mid-?range|beginning|understand|history|talk|see|do|eat|sleep|connect|military|gatsby|batcave|contents|health|careers|downtown|golf|tennis|venues|american|brazilian|peruvian|mexican|italian)$/i.test(
        w,
      ),
    )
  )
    return true;
  if (
    t.split(/\s+/).length >= 8 &&
    !/\b(park|museum|historic|refuge|trail|garden|bridge|island|beach|harbor|harbour|memorial|monument|sanctuary|preserve)\b/i.test(
      t,
    )
  )
    return true;
  if (/\b(shut down|launches|marks the|to bring|last week|faq|faqs|inspections)\b/i.test(t))
    return true;
  if (/\b(announces|announced|press releases?|major investment|identifies site|returns this weekend)\b/i.test(t))
    return true;
  if (
    t.split(/\s+/).length >= 7 &&
    /\b(pitches|thinks|to open|to replace|is moving|has closed|making a comeback|turns \d+|reopens as|threatens|killed in|for sale|just got|headed to|where to eat|added to your|most iconic|comeback)\b/i.test(
      t,
    )
  )
    return true;
  if (
    t.split(/\s+/).length >= 8 &&
    /\b(is|are|was|were|has|have|had)\b/i.test(t)
  )
    return true;
  if (t.split(/\s+/).length >= 12) return true;
  if (/^find a beach\b/i.test(t)) return true;
  if (/^(credit card|debit card|rewards card|gift card|sign in|account sign in)$/i.test(t))
    return true;
  if (/\b(credit card|rewards card|wyndham rewards)\b/i.test(t)) return true;
  if (/\b(hotel guide|visitor guide|travel guide|attractions guide)\b/i.test(t)) return true;
  if (/\bvacation rentals\b/i.test(t)) return true;
  if (/\battractions$/i.test(t) && !/\b(park|museum|zoo|garden|trail)\b/i.test(t)) return true;
  if (/\?/.test(t) && t.split(/\s+/).length >= 6) return true;
  if (
    /^(browse properties|pay parking tickets|exiting nps\.gov|state parks|administrative divisions|community portal|random article|random page|recent changes|sister regions|star articles|travel destinations|travel forum|trip planner|learn to edit|main navigation|early history|tourist information|state symbols|find your way around)$/i.test(
      t,
    )
  )
    return true;
  if (/^(discover|explore|plan|book|learn more)\b/i.test(t) && t.split(/\s+/).length <= 3)
    return true;
  if (/^find a (park|hotel|place|tour)s?$/i.test(t)) return true;
  if (
    /\b(earn\s+\d+x\s+points|\d+x\s+points|double points|wyndham rewards|travel bundles|member rates)\b/i.test(
      t,
    )
  )
    return true;
  if (/\b(lowest price|next stay|book direct|best rate|members always)\b/i.test(t))
    return true;
  if (/^(midscale|upscale|upper midscale|economy)$/i.test(t)) return true;
  if (/^(rooftop\s+)?restaurants?\s*(&|and)\s*bars$/i.test(t)) return true;
  if (/^rooftop restaurants?\b/i.test(t) && t.split(/\s+/).length <= 4) return true;
  if (
    /^(welcome to|your adventure|make memories|come hungry|book your stay|plan your visit|nearby hotels|start your (journey|trip)|experience the|discover more|learn more about|official visitor|visitor guide|beginning level|intermediate level|advanced level)\b/i.test(
      t,
    )
  )
    return true;
  if (
    /\b(unforgettable experience|must[- ]see attraction|book now and save|limited time offer)\b/i.test(
      t,
    )
  )
    return true;
  if (/^(beginning|intermediate|advanced) level$/i.test(t)) return true;
  if (
    /\b(loyalty program|exclusive (hotel )?deals|hotel deals|get exclusive|stay in the loop|subscriber hub|for subscribers|discover more on)\b/i.test(
      t,
    )
  )
    return true;
  if (/^hotels by /i.test(t)) return true;
  if (/^welcome to fabulous\b/i.test(t)) return true;
  if (
    /_/.test(decodeTitle(title)) &&
    !/\b(park|garden|museum|market|springs?|trail|theater|theatre|gallery|zoo|aquarium|pier|beach|village|district|tower|farm|orchard|winery|brewery|cafe|café|bakery|restaurant|bistro|hotel|inn|resort|tour|boat|kayak|spa|grill|kitchen|tavern|bar)\b/i.test(
      t,
    )
  ) {
    return true;
  }
  return false;
}

const NAV_CHROME_RE =
  /\b(wikipedia jump|jump to (navigation|content|search)|navigation main|contents current|about wikipedia|wikipedia contact|contribute help|search search|appearance donate|donate create|toggle (places|print|demographics)|article talk|edit view|save tools|simple english|tools tools|learn edit|main page|special pages|create account|log in|page tools|cite this page|wikidata item|printable version|permanent link|page information|what links here|related changes|upload file|wikimedia commons)\b/i;

const WIKI_LANGUAGE_TOKENS = new Set(
  [
    "cebuano",
    "cymraeg",
    "esperanto",
    "euskara",
    "malagasy",
    "norsk",
    "portugues",
    "português",
    "svenska",
    "suomi",
    "magyar",
    "lietuviu",
    "latviesu",
    "hrvatski",
    "bosanski",
    "shqip",
    "slovencina",
    "afrikaans",
    "alemannisch",
    "asturianu",
    "aymar",
    "boarisch",
    "brezhoneg",
    "catal",
    "catala",
    "català",
    "frysk",
    "galego",
    "bahasa",
    "igbo",
    "ladin",
    "bislama",
    "bamanankan",
    "gaeilge",
    "nordfriisk",
    "interlingua",
    "volapuk",
    "walon",
    "yorba",
    "zazaki",
    "basa",
    "bikol",
    "polski",
    "nederlands",
    "deutsch",
    "francais",
    "français",
    "espanol",
    "español",
    "italiano",
  ].map((s) => s.toLowerCase()),
);

function wikiLanguageTokens(title) {
  return String(title || "")
    .toLowerCase()
    .split(/\s+/)
    .map((t) => t.replace(/[^a-zà-ž]/gi, ""))
    .filter(Boolean);
}

function isWikiLanguageListLabel(title) {
  const tokens = wikiLanguageTokens(title);
  if (tokens.length < 2) return false;
  const hits = tokens.filter((t) => WIKI_LANGUAGE_TOKENS.has(t)).length;
  return hits >= 2;
}

export function containsWikiLanguageToken(title) {
  return wikiLanguageTokens(title).some((t) => WIKI_LANGUAGE_TOKENS.has(t));
}

export function isNavigationChromeLabel(title) {
  const t = decodeTitle(title).replace(/_/g, " ").replace(/\s+/g, " ").trim();
  if (!t) return true;
  if (NAV_CHROME_RE.test(t)) return true;
  if (isWikiLanguageListLabel(t)) return true;
  if (/^(jump|navigation|contents|current|about|contact|contribute|help|learn|search|appearance|donate|create|toggle|print|article|talk|edit|view|save|tools)$/i.test(t))
    return true;
  if (/^(wikipedia|wikivoyage|wikimedia)(\s+\w+){0,3}$/i.test(t)) return true;
  if (/^\d+\s+(origin|history|geography|demographics|economy|see|do|eat|sleep|get in|get around)\b/i.test(t))
    return true;
  if (/\btoggle\b/i.test(t)) return true;
  if (/^(history|geography|economy|culture|education|infrastructure|governance|sports|understand|etymology|demographics)(\s+\w+){0,3}$/i.test(t))
    return true;
  if (/\b(portugu|interlingual|policies help|save general)\b/i.test(t)) return true;
  if (/\bnews$/i.test(t) && t.split(/\s+/).length <= 3) return true;
  if (/^(british period|spanish period|columbian era|civil war|american revolution|american civil war|labor day|minor league|industrial revolution|civil rights|civil rights movement)$/i.test(t))
    return true;
  if (/^(basa bali|bikol central|asturianu az)(\s+\w+)*$/i.test(t)) return true;
  if (/^[A-Za-z]+ St\.?$/i.test(t)) return true;
  return false;
}

export function looksLikeStreetAddress(label) {
  const t = String(label || "").trim();
  if (!t) return false;
  if (/^\d+\s+\S+/.test(t)) return true;
  if (/\b\d{5}(?:-\d{4})?\b/.test(t) && /\b(st|street|ave|avenue|rd|road|blvd|drive|dr|hwy|lane|ln|way|pkwy)\b/i.test(t))
    return true;
  if (/\bunited states of america\b/i.test(t) && /,/.test(t)) return true;
  return false;
}

/** Hijacked, parked, or unrelated spam pages are not corroboration evidence. */
export function pageLooksUnusableEvidence(html) {
  const raw = String(html || "");
  if (!raw.trim()) return false;
  const title = raw.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "";
  const blob = `${title} ${raw.slice(0, 4000)}`;
  if (
    /\b(agen slot|link slot|slot gacor|judi online|togel online|casino online|situs slot)\b/i.test(
      blob,
    )
  ) {
    return true;
  }
  if (/\b(domain (is )?for sale|buy this domain|parked domain|this domain may be for sale)\b/i.test(blob)) {
    return true;
  }
  return false;
}

/** Prefer titles that look like named places / experiences. */
export function looksLikePlaceName(title) {
  const t = decodeTitle(title).replace(/_/g, " ").replace(/\s+/g, " ").trim();
  if (isChromeCandidate(t)) return false;
  if (
    /\b(park|garden|museum|market|springs?|trail|theater|theatre|gallery|zoo|aquarium|pier|beach|village|district|tower|farm|orchard|winery|brewery|cafe|café|bakery|restaurant|bistro|hotel|inn|resort|tour|boat|kayak|spa|grill|kitchen|tavern|bar|kabab|kebab|bridge|fort|landmark|memorial|monument)\b/i.test(
      t,
    )
  ) {
    return true;
  }
  const words = t.split(/\s+/);
  const capitalized = words.filter((w) => /^[A-Z0-9]/.test(w)).length;
  if (words.length === 1 && /^[A-Z][A-Za-z'’.-]{2,}$/.test(t) && !GENERIC_SINGLETON_RE.test(t)) {
    return true;
  }
  if (words.length >= 2 && words.length <= 6 && capitalized >= 2) return true;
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
