/**
 * Operating-status and relevance facts for dining recommendations.
 *
 * This is an overlay on the existing catalog + intelligence path. It is not a
 * second research system. Closed, rebranded, or meal/cuisine-mismatched venues
 * stay out of Concierge dining lists. Hours and prices remain unverified unless
 * separately evidenced; meal periods below are used only as coarse filters.
 */

function normalizeTitle(title) {
  return String(title || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * @typedef {object} DiningVenueFact
 * @property {string} canonicalTitle
 * @property {string[]} aliases
 * @property {"open"|"closed"|"rebranded"|"relocated"|"unknown"} status
 * @property {boolean} recommendable
 * @property {string} [successorTitle]
 * @property {string} [location]
 * @property {string} [description]
 * @property {string[]} cuisines
 * @property {string[]} meals
 * @property {"budget"|"moderate"|"upscale"|"luxury"} priceBand
 * @property {boolean} family
 * @property {boolean} romantic
 * @property {boolean} local
 * @property {boolean} touristCorridor
 * @property {boolean} foodHall
 * @property {string} evidence
 * @property {string} checkedAt
 */

/** @type {DiningVenueFact[]} */
const FACTS = [
  {
    canonicalTitle: "Luma on Park",
    aliases: ["luma", "luma on park"],
    status: "closed",
    recommendable: false,
    successorTitle: "AVA MediterrAegean",
    location: "290 S Park Ave, Winter Park, FL",
    description:
      "Permanently closed in September 2020. The former Park Avenue space is not Luma on Park.",
    cuisines: ["american"],
    meals: [],
    priceBand: "upscale",
    family: false,
    romantic: false,
    local: false,
    touristCorridor: false,
    foodHall: false,
    evidence:
      "Bungalower 2020-09-01: Luma on Park announced closure. AVA Winter Park official contact lists 290 S Park Ave as AVA, not Luma.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "SOCO",
    aliases: ["soco", "soco thornton park"],
    status: "closed",
    recommendable: false,
    successorTitle: "Osteria Ester",
    location: "629 E Central Blvd, Orlando, FL",
    description: "Permanently closed on May 26, 2025.",
    cuisines: ["southern"],
    meals: [],
    priceBand: "upscale",
    family: false,
    romantic: false,
    local: false,
    touristCorridor: false,
    foodHall: false,
    evidence:
      "Official socothorntonpark.com farewell: closed May 26, 2025. Osteria Ester now lists the same address.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "DOVECOTE",
    aliases: ["dovecote", "dovecote brasserie", "dove cote"],
    status: "closed",
    recommendable: false,
    location: "390 N Orange Ave, Orlando, FL",
    description: "Permanently closed at the downtown Orlando address in 2023.",
    cuisines: ["french"],
    meals: [],
    priceBand: "upscale",
    family: false,
    romantic: false,
    local: false,
    touristCorridor: false,
    foodHall: false,
    evidence:
      "Orlando Weekly 2023-10-02: last service Sept 30, 2023. Later reporting: Acropolis Greek Taverna took the space.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "The Boheme",
    aliases: ["the boheme", "boheme", "boheme grand bohemian"],
    status: "rebranded",
    recommendable: false,
    successorSameVenue: true,
    successorTitle: "Libra",
    location: "325 S Orange Ave, Orlando, FL",
    description:
      "The hotel restaurant formerly named The Boheme was renamed Libra in September 2026.",
    cuisines: ["contemporary"],
    meals: [],
    priceBand: "upscale",
    family: false,
    romantic: false,
    local: false,
    touristCorridor: false,
    foodHall: false,
    evidence:
      "Orlando Weekly 2026-09-01 and Hotel Beauden: Grand Bohemian became Hotel Beauden; The Boheme became Libra.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "Libra",
    aliases: ["libra", "libra orlando", "libra restaurant"],
    status: "open",
    recommendable: true,
    location: "325 S Orange Ave, Orlando, FL",
    description:
      "Hotel Beauden restaurant, formerly The Boheme — breakfast, lunch, dinner, and Sunday brunch downtown.",
    cuisines: ["contemporary", "american"],
    meals: ["breakfast", "brunch", "lunch", "dinner"],
    priceBand: "upscale",
    family: false,
    romantic: true,
    local: false,
    touristCorridor: false,
    foodHall: false,
    evidence:
      "Hotel Beauden homepage and OpenTable Libra listing, checked 2026-12-15. Breakfast/lunch/dinner hours published; Sunday jazz brunch continues.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "California Grill",
    aliases: ["california grill"],
    status: "open",
    recommendable: true,
    location: "Disney's Contemporary Resort, Lake Buena Vista, FL",
    description:
      "Dinner-only rooftop dining at Disney's Contemporary Resort with Magic Kingdom views.",
    cuisines: ["american", "seafood"],
    meals: ["dinner"],
    priceBand: "luxury",
    family: false,
    romantic: true,
    local: false,
    touristCorridor: true,
    foodHall: false,
    evidence:
      "Disney World official California Grill page: dinner 5:00–10:00 PM. Checked 2026-12-15.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "The Osprey Tavern",
    aliases: ["the osprey tavern", "osprey tavern", "the osprey"],
    status: "open",
    recommendable: true,
    location: "4899 New Broad St, Orlando, FL",
    description:
      "Baldwin Park New American tavern — dinner most nights and Sunday brunch.",
    cuisines: ["american"],
    meals: ["brunch", "dinner"],
    priceBand: "upscale",
    family: false,
    romantic: true,
    local: true,
    touristCorridor: false,
    foodHall: false,
    evidence:
      "Official ospreytavern.com hours: Sunday brunch and dinner Tue–Sun. Checked 2026-12-15.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "Kadence",
    aliases: ["kadence"],
    status: "open",
    recommendable: true,
    location: "1809 E Winter Park Rd, Orlando, FL",
    description:
      "Intimate Audubon Park omakase counter — reservations-focused Japanese dinner.",
    cuisines: ["japanese"],
    meals: ["dinner"],
    priceBand: "luxury",
    family: false,
    romantic: true,
    local: false,
    touristCorridor: false,
    foodHall: false,
    evidence:
      "Michelin Guide Kadence listing and kadenceorlando.com. 2026 Michelin star retention reported. Checked 2026-12-15.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "Christini's Ristorante Italiano",
    aliases: ["christinis ristorante italiano", "christinis", "christini"],
    status: "open",
    recommendable: true,
    location: "7600 Dr Phillips Blvd, Orlando, FL",
    description:
      "Upscale Italian dinner on Restaurant Row — romantic, reservation-oriented.",
    cuisines: ["italian"],
    meals: ["dinner"],
    priceBand: "luxury",
    family: false,
    romantic: true,
    local: false,
    touristCorridor: true,
    foodHall: false,
    evidence:
      "Official christinis.com: dinner seven nights, Dr. Phillips address. DBPR inspection 2026-12-09. Checked 2026-12-15.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "Jaleo by José Andrés",
    aliases: ["jaleo by jose andres", "jaleo"],
    status: "open",
    recommendable: true,
    location: "1482 Buena Vista Dr, Disney Springs, FL",
    description:
      "Spanish tapas and paella at Disney Springs — lunch and dinner, lively and shareable.",
    cuisines: ["spanish"],
    meals: ["lunch", "dinner"],
    priceBand: "upscale",
    family: true,
    romantic: false,
    local: false,
    touristCorridor: true,
    foodHall: false,
    evidence:
      "Disney Springs Jaleo page: lunch and dinner hours. Checked 2026-12-15.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "East End Market",
    aliases: ["east end market", "east market"],
    status: "open",
    recommendable: true,
    location: "3201 Corrine Dr, Orlando, FL",
    description:
      "Audubon Park neighborhood market and food hall — morning coffee, vendors, and casual grazing. Not a single restaurant.",
    cuisines: ["market"],
    meals: ["breakfast", "brunch", "lunch"],
    priceBand: "moderate",
    family: true,
    romantic: false,
    local: true,
    touristCorridor: false,
    foodHall: true,
    evidence:
      "Official eastendmkt.com Market Hall hours from 8am. Individual merchants vary. Checked 2026-12-15.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "DOMU",
    aliases: ["domu"],
    status: "open",
    recommendable: true,
    location: "3201 Corrine Dr, Orlando, FL",
    description:
      "Ramen restaurant at East End Market — dinner daily; brunch Saturday–Sunday only. Not a weekday breakfast restaurant.",
    cuisines: ["japanese"],
    meals: ["brunch", "dinner"],
    priceBand: "moderate",
    family: false,
    romantic: false,
    local: true,
    touristCorridor: false,
    foodHall: false,
    evidence:
      "Official DOMU site: dinner daily; brunch Saturday–Sunday 11:00–2:30. East End Market FAQ matches. Checked 2026-12-15.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "Black Bean Deli",
    aliases: ["black bean deli"],
    status: "open",
    recommendable: true,
    location: "1835 E Colonial Dr, Orlando, FL",
    description:
      "Casual Cuban counter — sandwiches and coffee from morning through evening.",
    cuisines: ["cuban"],
    meals: ["breakfast", "lunch", "dinner"],
    priceBand: "budget",
    family: true,
    romantic: false,
    local: true,
    touristCorridor: false,
    foodHall: false,
    evidence:
      "Official blackbeandeli.com: both locations open from 7am weekdays. Checked 2026-12-15.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "Reyes Mezcalería",
    aliases: ["reyes mezcaleria", "reyes"],
    status: "open",
    recommendable: true,
    location: "821 N Orange Ave, Orlando, FL",
    description:
      "Mexican dinner and mezcal in the North Quarter — dinner Monday–Saturday.",
    cuisines: ["mexican"],
    meals: ["dinner"],
    priceBand: "moderate",
    family: false,
    romantic: false,
    local: true,
    touristCorridor: false,
    foodHall: false,
    evidence:
      "Official reyesmex.com: Monday–Saturday 5–10pm, closed Sunday. Checked 2026-12-15.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "Bosphorous Turkish Cuisine",
    aliases: ["bosphorous turkish cuisine", "bosphorous", "bosphorus"],
    status: "open",
    recommendable: true,
    location: "108 S Park Ave, Winter Park, FL",
    description:
      "Park Avenue Turkish restaurant — kebabs, lavash, and mezze; lunch and dinner.",
    cuisines: ["turkish", "mediterranean"],
    meals: ["lunch", "dinner"],
    priceBand: "moderate",
    family: true,
    romantic: false,
    local: true,
    touristCorridor: false,
    foodHall: false,
    evidence:
      "Official bosphorousrestaurant.com/locations: Winter Park 108 S Park Ave, Sun–Thu 11–9, Fri–Sat 11–10. Checked 2026-12-15.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "Knife & Spoon",
    aliases: ["knife spoon", "knife and spoon"],
    status: "open",
    recommendable: true,
    location: "4012 Central Florida Pkwy, Orlando, FL",
    description:
      "Ritz-Carlton steak-and-seafood dinner room — luxury, dinner only.",
    cuisines: ["steak", "seafood"],
    meals: ["dinner"],
    priceBand: "luxury",
    family: false,
    romantic: true,
    local: false,
    touristCorridor: true,
    foodHall: false,
    evidence:
      "Official knifeandspoonrc.com: dining room daily 5:30–10:00 PM. Checked 2026-12-15.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "Prato",
    aliases: ["prato", "prado"],
    status: "open",
    recommendable: true,
    location: "124 N Park Ave, Winter Park, FL",
    description:
      "Park Avenue Italian — pizza and pasta; lunch and dinner.",
    cuisines: ["italian"],
    meals: ["lunch", "dinner"],
    priceBand: "upscale",
    family: false,
    romantic: true,
    local: true,
    touristCorridor: false,
    foodHall: false,
    evidence:
      "Official pratoitalian.com Winter Park hours: lunch from 11am and dinner. Checked 2026-12-15.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "The Capital Grille",
    aliases: ["the capital grille", "capital grille"],
    status: "open",
    recommendable: true,
    location: "4200 Conroy Rd, Orlando, FL",
    description:
      "Mall at Millenia steakhouse — lunch and dinner, dry-aged steaks.",
    cuisines: ["steak"],
    meals: ["lunch", "dinner"],
    priceBand: "luxury",
    family: false,
    romantic: true,
    local: false,
    touristCorridor: false,
    foodHall: false,
    evidence:
      "Official thecapitalgrille.com Orlando Millenia location page. Checked 2026-12-15.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "Norman's",
    aliases: ["normans", "normans florida kitchen"],
    status: "open",
    recommendable: true,
    location: "7924 Via Dellagio Way, Orlando, FL",
    description:
      "Norman Van Aken's New World cooking at Dellagio on Restaurant Row — dinner. No longer at the Ritz-Carlton.",
    cuisines: ["american", "seafood"],
    meals: ["dinner"],
    priceBand: "luxury",
    family: false,
    romantic: true,
    local: false,
    touristCorridor: true,
    foodHall: false,
    evidence:
      "Norman's left Grande Lakes in 2019; current Orlando restaurant is at Dellagio Town Center. Catalog Ritz address is stale.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "Christner's Prime Steak & Lobster",
    aliases: ["christners prime steak lobster", "christners"],
    status: "open",
    recommendable: true,
    location: "729 Lee Rd, Orlando, FL",
    description:
      "Family-owned classic steakhouse — dinner Monday–Saturday.",
    cuisines: ["steak"],
    meals: ["dinner"],
    priceBand: "luxury",
    family: false,
    romantic: true,
    local: true,
    touristCorridor: false,
    foodHall: false,
    evidence:
      "Official christnersprimesteakandlobster.com hours: dinner from 5pm, closed Sundays. Checked 2026-12-15.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "Eddie V's Prime Seafood",
    aliases: ["eddie vs prime seafood", "eddie vs", "eddie v"],
    status: "open",
    recommendable: true,
    location: "7488 W Sand Lake Rd, Orlando, FL",
    description:
      "Restaurant Row seafood dinner — raw bar, steaks, and live jazz.",
    cuisines: ["seafood", "steak"],
    meals: ["dinner"],
    priceBand: "luxury",
    family: false,
    romantic: true,
    local: false,
    touristCorridor: true,
    foodHall: false,
    evidence:
      "Official eddiev.com Orlando location: daily 4:00–10:00 PM. Checked 2026-12-15.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "Narcoossee's",
    aliases: ["narcoossees", "narcoossee"],
    status: "open",
    recommendable: true,
    location: "4401 Floridian Way, Lake Buena Vista, FL",
    description:
      "Grand Floridian waterfront seafood dinner with Seven Seas Lagoon views.",
    cuisines: ["seafood"],
    meals: ["dinner"],
    priceBand: "luxury",
    family: false,
    romantic: true,
    local: false,
    touristCorridor: true,
    foodHall: false,
    evidence:
      "Disney World official Narcoossee's page: dinner 5:00–9:30 PM. Checked 2026-12-15.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "Chef Art Smith's Homecomin'",
    aliases: ["chef art smiths homecomin", "homecomin"],
    status: "open",
    recommendable: true,
    location: "1602 E Buena Vista Dr, Disney Springs, FL",
    description:
      "Southern comfort at Disney Springs — lunch and dinner daily; brunch Saturday–Sunday only.",
    cuisines: ["southern", "american"],
    meals: ["brunch", "lunch", "dinner"],
    priceBand: "upscale",
    family: true,
    romantic: false,
    local: false,
    touristCorridor: true,
    foodHall: false,
    evidence:
      "Disney Springs / Disney World official pages: lunch and dinner daily; weekend brunch. Checked 2026-12-15.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "Maxine's on Shine",
    aliases: ["maxines on shine", "maxines"],
    status: "open",
    recommendable: true,
    location: "337 N Shine Ave, Orlando, FL",
    description:
      "Neighborhood bistro near Lake Eola — dinner Wednesday–Saturday and brunch Friday–Sunday.",
    cuisines: ["american"],
    meals: ["brunch", "dinner"],
    priceBand: "moderate",
    family: false,
    romantic: true,
    local: true,
    touristCorridor: false,
    foodHall: false,
    evidence:
      "Official maxinesonshine.com: dinner Wed–Sat 5–9, brunch Fri–Sun 10–3. Checked 2026-12-15.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "Pig Floyd's Urban Barbakoa",
    aliases: ["pig floyds urban barbakoa", "pig floyds", "pig floyd"],
    status: "open",
    recommendable: true,
    location: "1050 N Mills Ave, Orlando, FL",
    description:
      "Mills 50 barbecue, now sharing a kitchen with Pigzza at 1050 N Mills. The former 1326 N Mills address is closed.",
    cuisines: ["bbq"],
    meals: ["lunch", "dinner"],
    priceBand: "budget",
    family: true,
    romantic: false,
    local: true,
    touristCorridor: false,
    foodHall: false,
    evidence:
      "Official pigfloyds.com: combined Pig Floyd's x Pigzza at 1050 N Mills. Bungalower 2026-09-18: original 1326 location closed. Checked 2026-12-15.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "Capa",
    aliases: ["capa"],
    status: "open",
    recommendable: true,
    location: "10100 Dream Tree Blvd, Lake Buena Vista, FL",
    description:
      "Four Seasons rooftop Spanish-influenced steak dinner with fireworks views.",
    cuisines: ["steak", "spanish"],
    meals: ["dinner"],
    priceBand: "luxury",
    family: false,
    romantic: true,
    local: false,
    touristCorridor: true,
    foodHall: false,
    evidence:
      "Four Seasons official Capa page: dinner daily 5:00–10:00 PM. Checked 2026-12-15.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "Toothsome Chocolate Emporium",
    aliases: ["toothsome chocolate emporium", "toothsome"],
    status: "open",
    recommendable: true,
    location: "6000 Universal Blvd, Orlando, FL",
    description:
      "Universal CityWalk restaurant known for milkshakes and playful family dining; lunch and dinner.",
    cuisines: ["american"],
    meals: ["lunch", "dinner"],
    priceBand: "moderate",
    family: true,
    romantic: false,
    local: false,
    touristCorridor: true,
    foodHall: false,
    evidence:
      "Universal Orlando official dining page lists Toothsome at CityWalk. Checked 2026-12-15.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "The Ravenous Pig",
    aliases: ["the ravenous pig", "ravenous pig"],
    status: "open",
    recommendable: true,
    location: "565 W Fairbanks Ave, Winter Park, FL",
    description:
      "Winter Park gastropub — dinner most nights; brunch Saturday–Sunday.",
    cuisines: ["american"],
    meals: ["brunch", "lunch", "dinner"],
    priceBand: "upscale",
    family: false,
    romantic: true,
    local: true,
    touristCorridor: false,
    foodHall: false,
    evidence:
      "Official theravenouspig.com reservations/hours page. Checked 2026-12-15.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "Hawkers Asian Street Food",
    aliases: ["hawkers asian street food", "hawkers"],
    status: "open",
    recommendable: true,
    location: "1103 N Mills Ave, Orlando, FL",
    description:
      "Mills 50 pan-Asian small plates — lunch and dinner, casual and shareable.",
    cuisines: ["asian"],
    meals: ["lunch", "dinner"],
    priceBand: "moderate",
    family: true,
    romantic: false,
    local: true,
    touristCorridor: false,
    foodHall: false,
    evidence:
      "Official eathawkers.com Orlando Mills 50 hours from 11am. Checked 2026-12-15.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "Se7en Bites",
    aliases: ["se7en bites", "seven bites"],
    status: "open",
    recommendable: true,
    location: "617 N Primrose Dr, Orlando, FL",
    description:
      "Milk District bakery and breakfast/brunch/lunch spot. Closed Monday–Wednesday.",
    cuisines: ["american", "southern"],
    meals: ["breakfast", "brunch", "lunch"],
    priceBand: "moderate",
    family: true,
    romantic: false,
    local: true,
    touristCorridor: false,
    foodHall: false,
    evidence:
      "2026 listings show Se7en Bites operating Thu–Sun at 617 N Primrose. Official site hours page still shows older temporary hours; confirm before visiting.",
    checkedAt: "2026-12-15",
  },
  {
    canonicalTitle: "Black Rooster Taqueria",
    aliases: ["black rooster taqueria", "black rooster"],
    status: "open",
    recommendable: true,
    location: "1323 N Mills Ave, Orlando, FL",
    description:
      "Mills 50 taqueria — lunch and dinner Tuesday–Sunday.",
    cuisines: ["mexican"],
    meals: ["lunch", "dinner"],
    priceBand: "budget",
    family: true,
    romantic: false,
    local: true,
    touristCorridor: false,
    foodHall: false,
    evidence:
      "Official blackroostertaqueria.com Mills location page. Checked 2026-12-15.",
    checkedAt: "2026-12-15",
  },
];

const BY_ALIAS = new Map();
for (const fact of FACTS) {
  for (const alias of [normalizeTitle(fact.canonicalTitle), ...fact.aliases.map(normalizeTitle)]) {
    if (alias) BY_ALIAS.set(alias, fact);
  }
}

export function diningVenueFacts(title) {
  const n = normalizeTitle(title);
  if (!n) return null;
  if (BY_ALIAS.has(n)) return BY_ALIAS.get(n);
  for (const [alias, fact] of BY_ALIAS.entries()) {
    if (n === alias || n.startsWith(`${alias} `) || n.endsWith(` ${alias}`)) return fact;
  }
  return null;
}

export function isClosedOrStaleDiningName(title) {
  const fact = diningVenueFacts(title);
  return Boolean(fact && fact.recommendable !== true);
}

export function applyDiningVenueFacts(place) {
  if (!place?.title) return place;
  const fact = diningVenueFacts(place.title);
  if (!fact) {
    return {
      ...place,
      operatingStatus: place.source === "intelligence_verified" ? "intel_verified" : "unverified",
    };
  }
  if (!fact.recommendable) {
    if (fact.successorSameVenue && fact.successorTitle) {
      const successor = diningVenueFacts(fact.successorTitle);
      if (successor?.recommendable) {
        return applyDiningVenueFacts({
          ...place,
          title: successor.canonicalTitle,
        });
      }
    }
    return {
      ...place,
      operatingStatus: fact.status,
      recommendable: false,
      successorTitle: fact.successorTitle || null,
      venueFacts: fact,
    };
  }
  return {
    ...place,
    title: fact.canonicalTitle,
    location: fact.location || place.location,
    description: fact.description || place.description,
    operatingStatus: fact.status,
    recommendable: true,
    cuisines: fact.cuisines,
    meals: fact.meals,
    priceBand: fact.priceBand,
    familyFriendly: fact.family,
    romanticFit: fact.romantic,
    localFavorite: fact.local,
    touristCorridor: fact.touristCorridor,
    foodHall: fact.foodHall,
    venueFacts: fact,
  };
}

function blobOf(place) {
  return `${place.title || ""} ${place.description || ""} ${(place.moodTags || []).join(" ")} ${(place.cuisines || []).join(" ")}`.toLowerCase();
}

export function cuisineMatchesPlace(place, cuisines = []) {
  if (!cuisines.length) return true;
  const facts = place.venueFacts || diningVenueFacts(place.title);
  const owned = new Set((facts?.cuisines || place.cuisines || []).map((c) => String(c).toLowerCase()));
  const blob = blobOf(place);
  return cuisines.some((c) => {
    const want = String(c).toLowerCase();
    if (owned.has(want)) return true;
    if (want === "mediterranean") {
      return owned.has("turkish") || owned.has("greek") || owned.has("mediterranean") || /mediterranean|turkish|greek|mezze|kebab/.test(blob);
    }
    if (want === "turkish") {
      return owned.has("turkish") || /turkish|kebab|mezze|bosphor/.test(blob);
    }
    if (want === "japanese") {
      return owned.has("japanese") || /japanese|sushi|ramen|omakase|izakaya/.test(blob);
    }
    if (want === "seafood") {
      return owned.has("seafood") || /\bseafood\b|\boyster\b|\braw bar\b/.test(blob);
    }
    if (want === "steak") {
      return owned.has("steak") || /steak/.test(blob);
    }
    return blob.includes(want);
  });
}

export function mealMatchesPlace(place, mealSlot) {
  if (!mealSlot) return true;
  const facts = place.venueFacts || diningVenueFacts(place.title);
  const meals = facts?.meals || place.meals || [];
  if (meals.length) {
    if (mealSlot === "breakfast") return meals.includes("breakfast");
    if (mealSlot === "brunch") return meals.includes("brunch") || meals.includes("breakfast");
    return meals.includes(mealSlot);
  }
  const blob = blobOf(place);
  if (mealSlot === "breakfast") return /breakfast|opens at 7|open from 7|bakery/.test(blob);
  if (mealSlot === "brunch") return /brunch|breakfast/.test(blob);
  if (mealSlot === "lunch") return !/dinner only|omakase counter|dinner monday/.test(blob);
  return true;
}

export function placeFitsDiningIntent(place, intent = {}) {
  if (!place?.title) return false;
  if (place.recommendable === false || isClosedOrStaleDiningName(place.title)) return false;

  const catalogLike = place.source !== "intelligence_verified";
  const facts = place.venueFacts || diningVenueFacts(place.title);
  // Orlando catalog dining still requires the verified operating-status overlay.
  // Other destinations use destination-neutral maintenance gates instead of
  // the Orlando fact table, without promoting unverified discoveries.
  const cityId = String(place.cityId || "orlando").toLowerCase();
  if (catalogLike && !facts && (cityId === "orlando" || !place.cityId)) return false;
  if (facts && facts.recommendable !== true) return false;

  if (!cuisineMatchesPlace(place, intent.cuisines || [])) return false;
  if (!mealMatchesPlace(place, intent.mealSlot)) return false;

  if (intent.budget) {
    const band = facts?.priceBand || place.priceBand;
    if (band === "luxury" || band === "upscale") return false;
    if (!band && !/budget|inexpensive|cheap|affordable|casual|deli|taco|food hall|market/.test(blobOf(place))) {
      return false;
    }
  }

  if (intent.family) {
    if (facts && facts.family !== true) return false;
    if (!facts && !(place.moodTags || []).includes("family") && !/\bfamily|kids?\b/.test(blobOf(place))) {
      return false;
    }
    if (facts?.priceBand === "luxury" && facts.family !== true) return false;
  }

  if (intent.local) {
    if (facts) {
      if (facts.touristCorridor) return false;
      if (facts.local !== true && !facts.foodHall) return false;
    } else if (/disney|universal|citywalk|contemporary resort|grand floridian/.test(blobOf(place))) {
      return false;
    }
  }

  if (intent.romantic) {
    if (facts?.foodHall) return false;
    if (facts && facts.romantic !== true && facts.priceBand !== "luxury") return false;
  }

  if (intent.mealSlot === "breakfast" && (facts?.foodHall || place.foodHall)) {
    // Food halls can support breakfast only as a market, never as a substitute restaurant claim.
    return true;
  }

  return true;
}

export function diningFactsForPrompt(place) {
  const facts = place.venueFacts || diningVenueFacts(place.title);
  if (!facts) {
    return {
      operatingStatus: place.operatingStatus || "unverified",
      cuisineNote: "Cuisine and hours are unverified unless stated in the verified description.",
    };
  }
  return {
    operatingStatus: facts.status,
    cuisines: facts.cuisines,
    meals: facts.meals,
    priceBand: facts.priceBand,
    foodHall: facts.foodHall,
    evidenceCheckedAt: facts.checkedAt,
  };
}

export function unsupportedDiningReplyClaims(reply) {
  const text = String(reply || "");
  const issues = [];
  if (/\bluma on park\b|\bsoco\b|\bdovecote\b|\bthe boheme\b/i.test(text)) {
    issues.push("closed_or_stale_dining_name");
  }
  if (/\bdomu\b[\s\S]{0,120}\bsushi\b|\bsushi\b[\s\S]{0,120}\bdomu\b/i.test(text)) {
    issues.push("domu_sushi_claim");
  }
  return issues;
}

export { FACTS as DINING_VENUE_FACTS, normalizeTitle as normalizeDiningTitle };
