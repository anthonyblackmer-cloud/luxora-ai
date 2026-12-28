/**
 * Multi-source corroboration for discovery candidates.
 * Sentiment ≠ operational fact. No fabricated reviews.
 */
import { isInExistingCatalog } from "./catalog_index.mjs";
import { isChromeCandidate, looksLikePlaceName } from "./candidate_quality.mjs";
import { isClosedOrStaleDiningName } from "./dining_venue_facts.mjs";
import { isExcludedFromCustomerRecommendations } from "./knowledge_maintenance.mjs";
import {
  emptyExperienceProfile,
  advanceLifecycle,
} from "./experience_profile.mjs";
import { assertNotDistantAsNearby } from "./geographic_taxonomy.mjs";
import { assessCorroborationLayers } from "./sentiment_corroboration.mjs";

/**
 * Investigation seeds: real Central Florida experiences intentionally
 * underrepresented vs theme-park-heavy catalogs. Each has allowlisted
 * primary URLs for operational corroboration.
 */
/** Per-destination investigation seeds — expand expertise beyond tourist staples. */
export const DESTIN_30A_INVESTIGATION_SEEDS = [
  {
    name: "Henderson Beach State Park",
    category: "beach_waterfront",
    whySpecial:
      "State-park beach with boardwalks and dunes — quieter than Harbor Boardwalk crowds when capacity allows.",
    bestFor: ["families", "nature", "beach", "photography"],
    notIdealFor: ["nightlife_only"],
    geoClass: "primary_destination",
    oneWayDriveMinFromHub: 10,
    neighborhood: "Destin",
    practical: {
      area: "Destin",
      typicalDurationHours: 3,
      rainFriendly: false,
      carHelpful: true,
      costBand: "low",
    },
    sentimentPublicPatterns: ["praised for quieter beach day"],
    negativePatterns: ["parking fills on peak weekends"],
    sources: [
      {
        id: "wiki_henderson",
        url: "https://en.wikipedia.org/wiki/Henderson_Beach_State_Park",
        kind: "public_encyclopedia",
      },
    ],
  },
  {
    name: "Grayton Beach State Park",
    category: "beach_waterfront",
    whySpecial:
      "Classic 30A state park with coastal dune lakes — signature South Walton nature day.",
    bestFor: ["nature", "couples", "photography", "families"],
    notIdealFor: ["theme_park_only"],
    geoClass: "nearby_experience",
    oneWayDriveMinFromHub: 25,
    neighborhood: "Grayton Beach",
    practical: {
      area: "Santa Rosa Beach / 30A",
      typicalDurationHours: 3,
      rainFriendly: false,
      carHelpful: true,
      costBand: "low",
    },
    sentimentPublicPatterns: ["often called a 30A must for nature"],
    negativePatterns: ["entrance gates can queue in season"],
    sources: [
      {
        id: "wiki_grayton",
        url: "https://en.wikipedia.org/wiki/Grayton_Beach_State_Park",
        kind: "public_encyclopedia",
      },
    ],
  },
  {
    name: "Seaside",
    category: "discovery_candidate",
    whySpecial:
      "Planned New Urbanist town on 30A — walkable square, beach access, and design landmark.",
    bestFor: ["couples", "photography", "foodie", "architecture"],
    notIdealFor: ["budget_strict"],
    geoClass: "nearby_experience",
    oneWayDriveMinFromHub: 30,
    neighborhood: "Seaside",
    practical: {
      area: "Seaside / 30A",
      typicalDurationHours: 3,
      rainFriendly: true,
      carHelpful: true,
      costBand: "moderate_to_high",
    },
    sentimentPublicPatterns: ["iconic 30A town square"],
    negativePatterns: ["busy and pricey in peak season"],
    sources: [
      {
        id: "wiki_seaside",
        url: "https://en.wikipedia.org/wiki/Seaside,_Florida",
        kind: "public_encyclopedia",
      },
    ],
  },
];

export const NYC_INVESTIGATION_SEEDS = [
  {
    name: "Central Park",
    category: "garden_nature",
    whySpecial:
      "Manhattan's primary green lung — loops, lakes, and museums on the perimeter without leaving the borough.",
    bestFor: ["families", "couples", "photography", "nature", "first_timers"],
    notIdealFor: [],
    geoClass: "primary_destination",
    oneWayDriveMinFromHub: 15,
    neighborhood: "Manhattan — Midtown / Uptown",
    practical: {
      area: "Manhattan",
      typicalDurationHours: 3,
      rainFriendly: false,
      carHelpful: false,
      costBand: "free",
    },
    sentimentPublicPatterns: ["essential NYC outdoor day"],
    negativePatterns: ["crowded at iconic overlooks"],
    sources: [
      {
        id: "centralparknyc",
        url: "https://www.centralparknyc.org/",
        kind: "park_authority",
      },
      {
        id: "wiki_central_park",
        url: "https://en.wikipedia.org/wiki/Central_Park",
        kind: "public_encyclopedia",
      },
    ],
  },
  {
    name: "The High Line",
    category: "discovery_candidate",
    whySpecial:
      "Elevated park on a former rail line — walkable midtown-to-chelsea views and plantings.",
    bestFor: ["couples", "photography", "architecture", "first_timers"],
    notIdealFor: ["avoid_crowds_strict"],
    geoClass: "primary_destination",
    oneWayDriveMinFromHub: 20,
    neighborhood: "Manhattan — Chelsea / Meatpacking",
    practical: {
      area: "Manhattan",
      typicalDurationHours: 1.5,
      rainFriendly: false,
      carHelpful: false,
      costBand: "free",
    },
    sentimentPublicPatterns: ["signature contemporary NYC walk"],
    negativePatterns: ["peak hours feel congested"],
    sources: [
      {
        id: "wiki_high_line",
        url: "https://en.wikipedia.org/wiki/High_Line",
        kind: "public_encyclopedia",
      },
    ],
  },
  {
    name: "Brooklyn Bridge Park",
    category: "garden_nature",
    whySpecial:
      "Waterfront park with skyline views — picnic lawns and piers without a long day trip.",
    bestFor: ["families", "couples", "photography", "preferLocal"],
    notIdealFor: [],
    geoClass: "nearby_experience",
    oneWayDriveMinFromHub: 25,
    neighborhood: "Brooklyn — DUMBO",
    practical: {
      area: "Brooklyn",
      typicalDurationHours: 2,
      rainFriendly: false,
      carHelpful: false,
      costBand: "free",
    },
    sentimentPublicPatterns: ["favorite skyline picnic spot"],
    negativePatterns: ["windy on the piers"],
    sources: [
      {
        id: "wiki_bbp",
        url: "https://en.wikipedia.org/wiki/Brooklyn_Bridge_Park",
        kind: "public_encyclopedia",
      },
    ],
  },
];

export const CITY_INVESTIGATION_SEEDS = {
  orlando: null, // use ORLANDO_INVESTIGATION_SEEDS
  "destin-30a": DESTIN_30A_INVESTIGATION_SEEDS,
  nyc: NYC_INVESTIGATION_SEEDS,
};

export const ORLANDO_INVESTIGATION_SEEDS = [
  {
    name: "Mead Botanical Garden",
    category: "garden_nature",
    whySpecial:
      "Quiet Winter Park botanical garden with boardwalks and native plantings — a calm counterpoint to theme-park intensity.",
    bestFor: ["couples", "nature", "photography", "low_crowd", "families_with_toddlers"],
    notIdealFor: ["thrill_seekers", "theme_park_only"],
    geoClass: "nearby_experience",
    oneWayDriveMinFromHub: 20,
    neighborhood: "Winter Park",
    practical: {
      area: "Winter Park",
      typicalDurationHours: 1.5,
      rainFriendly: false,
      carHelpful: true,
      costBand: "free_or_low",
    },
    sentimentPublicPatterns: [
      "praised as peaceful and local",
      "often described as overlooked vs Leu Gardens",
    ],
    negativePatterns: ["limited facilities compared with larger gardens"],
    trailHints: ["Winter Park Scenic Boat Tour", "Park Avenue"],
    sources: [
      {
        id: "winterpark_mead",
        url: "https://cityofwinterpark.org/departments/parks-recreation/parks/mead-botanical-garden/",
        kind: "official_municipal",
      },
      {
        id: "mead_wikipedia",
        url: "https://en.wikipedia.org/wiki/Mead_Botanical_Garden",
        kind: "public_encyclopedia",
      },
    ],
  },
  {
    name: "Kraft Azalea Garden",
    category: "garden_nature",
    whySpecial:
      "Lakeside Winter Park garden famous for seasonal azaleas and cypress reflections — short stop with high scenic payoff.",
    bestFor: ["couples", "photography", "morning_light", "short_visits"],
    notIdealFor: ["full_day_plans", "wheelchair_uneven_paths_risk"],
    geoClass: "nearby_experience",
    oneWayDriveMinFromHub: 22,
    neighborhood: "Winter Park",
    practical: {
      area: "Winter Park",
      typicalDurationHours: 0.75,
      rainFriendly: false,
      carHelpful: true,
      costBand: "free",
    },
    sentimentPublicPatterns: [
      "photographers highlight sunrise/golden hour",
      "visitors note limited parking nearby",
    ],
    sources: [
      {
        id: "winterpark_kraft",
        url: "https://cityofwinterpark.org/departments/parks-recreation/parks/kraft-azalea-garden/",
        kind: "official_municipal",
      },
      {
        id: "kraft_wikipedia",
        url: "https://en.wikipedia.org/wiki/Kraft_Azalea_Garden",
        kind: "public_encyclopedia",
      },
    ],
  },
  {
    name: "East End Market",
    category: "dining_market",
    whySpecial:
      "Audubon Park food hall / market with local vendors — a resident favorite for casual meals without I-Drive tourist density.",
    bestFor: ["foodie", "families", "locals_vibe", "no_reservation"],
    notIdealFor: ["fine_dining_only", "quiet_romantic_dinner"],
    geoClass: "primary_destination",
    oneWayDriveMinFromHub: 10,
    neighborhood: "Mills 50 / Audubon Park",
    practical: {
      area: "Audubon Park / Mills 50",
      typicalDurationHours: 1.5,
      rainFriendly: true,
      carHelpful: true,
      costBand: "moderate",
    },
    trailHints: ["Audubon Park Garden District", "Mills 50"],
    sentimentPublicPatterns: [
      "recurring praise for vendor variety",
      "weekend crowding commonly mentioned",
    ],
    sources: [
      {
        id: "eastend_wikipedia",
        url: "https://en.wikipedia.org/wiki/East_End_Market",
        kind: "public_encyclopedia",
      },
      {
        id: "visitorlando_east_end",
        url: "https://www.visitorlando.com/search/?q=East+End+Market",
        kind: "tourism_authority_search",
      },
    ],
  },
  {
    name: "Wekiwa Springs State Park",
    category: "springs_parks_trails",
    whySpecial:
      "First-magnitude spring swim + shaded trails ~30 minutes north of Orlando — the classic local cool-off day trip.",
    bestFor: ["families", "outdoors", "summer_heat", "active"],
    notIdealFor: ["mobility_limited_steep_areas", "late_afternoon_arrival_weekends"],
    geoClass: "nearby_experience",
    oneWayDriveMinFromHub: 35,
    neighborhood: "Apopka",
    practical: {
      area: "Apopka / northwest Orlando metro",
      typicalDurationHours: 3,
      rainFriendly: false,
      carHelpful: true,
      costBand: "state_park_fee",
      arriveEarly: true,
    },
    sentimentPublicPatterns: [
      "water clarity and trails praised when arriving early",
    ],
    negativePatterns: [
      "capacity closures on peak weekends are a recurring complaint",
      "late arrival often means turned away",
    ],
    sources: [
      {
        id: "fl_state_parks_wekiwa",
        url: "https://www.floridastateparks.org/parks-and-trails/wekiwa-springs-state-park",
        kind: "official_state_park",
      },
      {
        id: "wekiwa_wikipedia",
        url: "https://en.wikipedia.org/wiki/Wekiwa_Springs_State_Park",
        kind: "public_encyclopedia",
      },
    ],
  },
  {
    name: "Plant Street Market",
    category: "dining_market",
    whySpecial:
      "Winter Garden market hall + walkable downtown Plant Street — local food and evening atmosphere away from International Drive.",
    bestFor: ["foodie", "evening", "families", "couples"],
    notIdealFor: ["car_free_from_disney_without_rideshare"],
    geoClass: "nearby_experience",
    oneWayDriveMinFromHub: 30,
    neighborhood: "Winter Garden",
    practical: {
      area: "Winter Garden",
      typicalDurationHours: 2,
      rainFriendly: true,
      carHelpful: true,
      costBand: "moderate",
    },
    sentimentPublicPatterns: [
      "locals recommend pairing with downtown Winter Garden stroll",
    ],
    negativePatterns: ["parking can be tight on event nights"],
    trailHints: ["Downtown Winter Garden", "West Orange Trail"],
    sources: [
      {
        id: "plantstreet_official",
        url: "https://www.plantstreetmarket.com/",
        kind: "operator",
      },
      {
        id: "visitorlando_plant_street",
        url: "https://www.visitorlando.com/search/?q=Plant+Street+Market",
        kind: "tourism_authority_search",
      },
    ],
  },
  {
    name: "Orlando Museum of Art",
    category: "museum_culture",
    whySpecial:
      "Loch Haven cultural campus museum — rainy-day and arts-curious alternative to parks.",
    bestFor: ["culture", "rainy_day", "adults", "couples"],
    notIdealFor: ["toddlers_needing_active_play"],
    geoClass: "primary_destination",
    oneWayDriveMinFromHub: 12,
    neighborhood: "Loch Haven",
    practical: {
      area: "Loch Haven / North Orange",
      typicalDurationHours: 2,
      rainFriendly: true,
      carHelpful: true,
      costBand: "moderate",
    },
    sentimentPublicPatterns: [
      "visitors appreciate manageable scale vs mega-museums",
      "check exhibition calendar before visiting",
    ],
    sources: [
      {
        id: "oma_official",
        url: "https://omart.org/",
        kind: "operator",
      },
    ],
  },
  {
    name: "Mennello Museum of American Art",
    category: "museum_culture",
    whySpecial:
      "Compact lakeside American art museum in Loch Haven — short cultural stop with outdoor sculpture interest.",
    bestFor: ["culture", "rainy_day", "short_visits", "couples"],
    notIdealFor: ["large_group_entertainment"],
    geoClass: "primary_destination",
    oneWayDriveMinFromHub: 12,
    neighborhood: "Loch Haven",
    practical: {
      area: "Loch Haven Park",
      typicalDurationHours: 1.25,
      rainFriendly: true,
      carHelpful: true,
      costBand: "low_moderate",
    },
    sentimentPublicPatterns: [
      "praised for intimate galleries",
      "often paired with nearby science/history museums",
    ],
    trailHints: ["Orlando Museum of Art", "Orlando Science Center"],
    sources: [
      {
        id: "mennello_official",
        url: "https://www.mennellomuseum.org/",
        kind: "operator",
      },
    ],
  },
  {
    name: "DeLeon Springs State Park",
    category: "springs_parks_trails",
    whySpecial:
      "Day-trip spring famous for cook-your-own pancakes at the old sugar mill — distinctive local ritual experience.",
    bestFor: ["families", "brunch", "outdoors", "unique_local"],
    notIdealFor: ["tight_schedules", "theme_park_same_day"],
    geoClass: "regional_excursion",
    oneWayDriveMinFromHub: 60,
    neighborhood: "DeLand",
    practical: {
      area: "DeLand area (~1 hour north)",
      typicalDurationHours: 3.5,
      rainFriendly: "partial",
      carHelpful: true,
      costBand: "state_park_fee_plus_food",
      arriveEarly: true,
    },
    sentimentPublicPatterns: [
      "spring swim praised when water levels cooperate",
    ],
    negativePatterns: [
      "pancake restaurant waits are legendary — arrive early",
    ],
    sources: [
      {
        id: "fl_state_parks_deleon",
        url: "https://www.floridastateparks.org/parks-and-trails/de-leon-springs-state-park",
        kind: "official_state_park",
      },
      {
        id: "deleon_wikipedia",
        url: "https://en.wikipedia.org/wiki/De_Leon_Springs_State_Park",
        kind: "public_encyclopedia",
      },
    ],
  },
  {
    name: "Mount Dora",
    category: "historic",
    whySpecial:
      "Historic hillside town north of Orlando with antique shopping, lake views, and a slower Central Florida pace — classic regional excursion.",
    bestFor: ["couples", "shopping", "historic", "relaxed_day"],
    notIdealFor: ["thrill_seekers", "theme_park_same_day"],
    geoClass: "regional_excursion",
    oneWayDriveMinFromHub: 50,
    neighborhood: "Mount Dora",
    practical: {
      area: "Mount Dora",
      typicalDurationHours: 4,
      rainFriendly: "partial",
      carHelpful: true,
      costBand: "moderate",
    },
    sentimentPublicPatterns: [
      "visitors praise walkable downtown and festivals",
    ],
    negativePatterns: ["weekend antique-district crowds"],
    sources: [
      {
        id: "mountdora_official",
        url: "https://www.mountdora.com/",
        kind: "tourism_authority",
      },
      {
        id: "mountdora_wikipedia",
        url: "https://en.wikipedia.org/wiki/Mount_Dora,_Florida",
        kind: "public_encyclopedia",
      },
    ],
  },
  {
    name: "Cocoa Beach Pier",
    category: "beach_waterfront",
    whySpecial:
      "Space Coast beach day trip from Orlando — pier, surf culture, and Atlantic shoreline without leaving Central Florida for the day.",
    bestFor: ["families", "beach", "extended_day_trip"],
    notIdealFor: ["no_car", "half_day_only"],
    geoClass: "extended_day_trip",
    oneWayDriveMinFromHub: 75,
    neighborhood: "Cocoa Beach",
    practical: {
      area: "Cocoa Beach / Space Coast",
      typicalDurationHours: 6,
      rainFriendly: false,
      carHelpful: true,
      costBand: "moderate",
    },
    sentimentPublicPatterns: ["classic Orlando-to-beach day trip"],
    negativePatterns: ["traffic on I-4 / Beachline can erase beach time"],
    sources: [
      {
        id: "cocoabeach_pier_official",
        url: "https://www.cocoabeach.com/",
        kind: "tourism_authority",
      },
      {
        id: "cocoabeach_wikipedia",
        url: "https://en.wikipedia.org/wiki/Cocoa_Beach,_Florida",
        kind: "public_encyclopedia",
      },
      {
        id: "visit_florida_cocoa",
        url: "https://www.visitflorida.com/places-to-go/central/cocoa-beach/",
        kind: "state_tourism",
      },
    ],
  },
  {
    name: "Plant Street Market",
    category: "dining_market",
    whySpecial:
      "Winter Garden food hall and maker market in a restored historic district — local evening alternative to I-Drive.",
    bestFor: ["foodie", "families", "evening", "preferLocal"],
    notIdealFor: ["fine_dining_only"],
    geoClass: "nearby_experience",
    oneWayDriveMinFromHub: 30,
    neighborhood: "Winter Garden",
    practical: {
      area: "Winter Garden / Plant Street",
      typicalDurationHours: 2,
      rainFriendly: true,
      carHelpful: true,
      costBand: "moderate",
    },
    sentimentPublicPatterns: [
      "locals recommend for casual dinner and weekend browsing",
    ],
    sources: [
      {
        id: "plant_street_official",
        url: "https://www.plantstreetmarket.com/",
        kind: "operator",
      },
      {
        id: "wintergarden_city",
        url: "https://www.cwgdn.com/",
        kind: "municipal_official",
      },
    ],
  },
  {
    name: "Orlando Museum of Art",
    category: "museum_culture",
    whySpecial:
      "Loch Haven fine-art museum — rainy-day culture stop with rotating exhibitions.",
    bestFor: ["culture", "rainy_day", "couples", "adults"],
    notIdealFor: ["thrill_seekers"],
    geoClass: "primary_destination",
    oneWayDriveMinFromHub: 12,
    neighborhood: "Loch Haven",
    practical: {
      area: "Loch Haven Park",
      typicalDurationHours: 2,
      rainFriendly: true,
      carHelpful: true,
      costBand: "moderate",
    },
    sentimentPublicPatterns: ["reliable indoor culture option near downtown"],
    sources: [
      {
        id: "oma_official",
        url: "https://omart.org/",
        kind: "operator",
      },
      {
        id: "oma_wikipedia",
        url: "https://en.wikipedia.org/wiki/Orlando_Museum_of_Art",
        kind: "public_encyclopedia",
      },
    ],
  },
  {
    name: "Lake Eola Park",
    category: "springs_parks_trails",
    whySpecial:
      "Downtown Orlando's signature lake park — swan boats, skyline views, and free evening walks.",
    bestFor: ["families", "couples", "short_visits", "preferLocal"],
    notIdealFor: ["wilderness_seekers"],
    geoClass: "primary_destination",
    oneWayDriveMinFromHub: 5,
    neighborhood: "Downtown Orlando",
    practical: {
      area: "Downtown Orlando",
      typicalDurationHours: 1.5,
      rainFriendly: false,
      carHelpful: false,
      costBand: "free",
    },
    sentimentPublicPatterns: ["frequent local sunset and event venue"],
    sources: [
      {
        id: "lake_eola_city",
        url: "https://www.orlando.gov/Parks-the-Environment/Directory/Lake-Eola-Park",
        kind: "official_municipal",
      },
      {
        id: "lake_eola_wikipedia",
        url: "https://en.wikipedia.org/wiki/Lake_Eola_Park",
        kind: "public_encyclopedia",
      },
    ],
  },
];

export function rejectIfChrome(name, reasonExtra = null) {
  if (!isChromeCandidate(name) && looksLikePlaceName(name)) return null;
  return {
    rejected: true,
    status: "rejected",
    rejectReason: reasonExtra || "chrome_or_non_place_heading",
    confidence: "rejected",
  };
}

function pageMentionsName(html, name) {
  if (!html || !name) return false;
  const plain = html.replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .toLowerCase();
  const tokens = name.toLowerCase().split(/\s+/).filter((t) => t.length > 2);
  if (!tokens.length) return false;
  return tokens.every((t) => plain.includes(t));
}

function extractPracticalHints(html) {
  const plain = String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .slice(0, 12000);
  const hours =
    plain.match(
      /\b(?:hours?|open(?:ing)? hours?|daily)\b[^.]{0,80}\d{1,2}\s*(?::|\.)\s*\d{2}\s*(?:a\.?m\.?|p\.?m\.?)/i,
    )?.[0] || null;
  const fee =
    plain.match(
      /\b(?:admission|entrance fee|vehicle fee|\$\d{1,3}(?:\.\d{2})?)\b[^.]{0,60}/i,
    )?.[0] || null;
  return {
    hoursSnippet: hours ? hours.trim().slice(0, 160) : null,
    feeSnippet: fee ? fee.trim().slice(0, 120) : null,
    pageLength: plain.length,
  };
}

/**
 * Corroborate one investigation seed using allowlisted fetches.
 * Returns experience record ready for upsert.
 */
export async function corroborateSeed(seed, fetchText) {
  const outsideCatalog = !isInExistingCatalog(seed.name);
  const evidence = [];
  let okSources = 0;
  let mentioned = 0;
  const practicalHints = [];

  for (const src of seed.sources || []) {
    const fetched = await fetchText(src.url);
    evidence.push({
      kind: "allowlisted_corroboration_fetch",
      sourceId: src.id,
      url: src.url,
      sourceKind: src.kind,
      ok: fetched.ok === true,
      status: fetched.status || null,
      reason: fetched.reason || null,
      atUtc: new Date().toISOString(),
    });
    if (!fetched.ok) continue;
    okSources += 1;
    const hits = pageMentionsName(fetched.text, seed.name);
    if (hits) mentioned += 1;
    practicalHints.push(extractPracticalHints(fetched.text));
  }

  const operationalHit = okSources >= 1 && mentioned >= 1;
  const awaiting = okSources >= 1 && mentioned === 0;
  const rejected = okSources === 0;

  const hoursSnippet =
    practicalHints.find((h) => h.hoursSnippet)?.hoursSnippet || null;
  const feeSnippet =
    practicalHints.find((h) => h.feeSnippet)?.feeSnippet || null;

  const geoClass = seed.geoClass || null;
  const nearbyClaim = seed.claimedAsNearby === true;
  const geoGate = assertNotDistantAsNearby(geoClass, nearbyClaim);

  const layers = assessCorroborationLayers({
    evidence,
    sentimentHypotheses: seed.sentimentPublicPatterns || [],
    negativeHypotheses: seed.negativePatterns || [],
  });
  // Operational verification uses official/encyclopedia fetches with name mention.
  // Seed sentiment strings are hypotheses until a sentiment-capable source corroborates.
  layers.operationalFactsVerified = operationalHit;
  if (!layers.sentimentVerified) {
    layers.sentimentStatus = (seed.sentimentPublicPatterns || []).length
      ? "hypothesis_only_not_community_consensus"
      : "unknown";
  }

  let lifecycle = "discovered";
  if (rejected) lifecycle = "rejected";
  else if (operationalHit) {
    lifecycle = advanceLifecycle("corroborated", "itinerary_eligible");
  } else if (awaiting) lifecycle = "investigated";

  const status = rejected
    ? "rejected"
    : operationalHit
      ? "itinerary_ready"
      : awaiting
        ? "awaiting_corroboration"
        : "discovered";

  const profile = emptyExperienceProfile({
    name: seed.name,
    category: seed.category,
    whySpecial: seed.whySpecial,
    bestFor: seed.bestFor,
    notIdealFor: seed.notIdealFor,
    practical: seed.practical,
    sentimentPublicPatterns: seed.sentimentPublicPatterns,
    negativePatterns: seed.negativePatterns,
    geoClass,
    area: seed.practical?.area,
    neighborhood: seed.neighborhood,
    oneWayDriveMinFromHub: seed.oneWayDriveMinFromHub,
    lifecycle,
    confidence: operationalHit
      ? "itinerary_ready"
      : awaiting
        ? "awaiting_corroboration"
        : "candidate_unverified",
    evidence,
  });
  profile.reputation.recurringPositive = [];
  profile.reputation.recurringNegative = [];
  profile.reputation.local = null;
  profile.reputation.visitor = null;
  profile.provenance.confidence = operationalHit
    ? "operationally_verified_sentiment_unverified"
    : profile.provenance.confidence;

  return {
    name: seed.name,
    category: seed.category,
    source: "discovery_corroborated",
    status,
    lifecycle,
    rejected: rejected || undefined,
    rejectReason: rejected
      ? "primary_source_unreachable"
      : !geoGate.ok
        ? geoGate.reason
        : undefined,
    outsideExistingCatalog: outsideCatalog,
    discoveryOrigin: "independent_investigation_seed",
    operationalFactsVerified: operationalHit,
    sentimentVerified: layers.sentimentVerified,
    corroborationLayers: layers,
    sentimentHypotheses: seed.sentimentPublicPatterns || [],
    negativeHypotheses: seed.negativePatterns || [],
    // Deprecated aliases — do not treat as verified community consensus
    sentimentPublicPatterns: seed.sentimentPublicPatterns || [],
    negativePatterns: seed.negativePatterns || [],
    confidence: profile.provenance.confidence,
    itineraryReady: operationalHit && geoGate.ok,
    whySpecial: seed.whySpecial,
    bestFor: seed.bestFor || [],
    notIdealFor: seed.notIdealFor || [],
    geo: profile.geo,
    geoClass,
    profile,
    trailHints: seed.trailHints || [],
    practical: {
      ...(seed.practical || {}),
      hoursSnippet,
      feeSnippet,
      corroboratedAtUtc: new Date().toISOString(),
    },
    evidence,
    note: operationalHit
      ? "Operational existence/characteristics corroborated via allowlisted primary sources. Sentiment remains hypothesis until authorized reputation sources corroborate — not promotional consensus."
      : awaiting
        ? "Source reachable but name corroboration weak — awaiting further evidence"
        : "Could not reach primary sources",
    usedInItineraryCount: 0,
  };
}

export async function corroborateHtmlCandidate(title, sourceMeta, fetchText) {
  const chrome = rejectIfChrome(title);
  if (chrome) {
    return {
      name: title,
      category: "discovery_candidate",
      source: "discovery",
      ...chrome,
      outsideExistingCatalog: !isInExistingCatalog(title),
      evidence: [
        {
          kind: "rejected_chrome",
          ...sourceMeta,
          atUtc: new Date().toISOString(),
        },
      ],
    };
  }
  if (
    isClosedOrStaleDiningName(title) ||
    isExcludedFromCustomerRecommendations(title, sourceMeta?.cityId, { title })
  ) {
    return {
      name: title,
      category: "discovery_candidate",
      source: "discovery",
      rejected: true,
      status: "rejected",
      rejectReason: isClosedOrStaleDiningName(title)
        ? "closed_or_stale_dining_name"
        : "maintenance_excluded",
      recommendable: false,
      retainedHistorically: true,
      confidence: "rejected",
      outsideExistingCatalog: !isInExistingCatalog(title),
      evidence: [
        {
          kind: "rejected_closed_or_stale_dining",
          ...sourceMeta,
          atUtc: new Date().toISOString(),
        },
      ],
    };
  }
  return {
    name: title,
    category: "discovery_candidate",
    source: "discovery",
    discoveryOrigin: "html_allowlist_discovery",
    status: "awaiting_corroboration",
    confidence: "awaiting_corroboration",
    outsideExistingCatalog: !isInExistingCatalog(title),
    operationalFactsVerified: false,
    sentimentVerified: false,
    whySpecial: null,
    bestFor: [],
    notIdealFor: [],
    evidence: [
      {
        kind: "allowlisted_page_heading",
        ...sourceMeta,
        atUtc: new Date().toISOString(),
        note: "Heading candidate — queued for corroboration",
      },
    ],
    note: "Awaiting multi-source corroboration before itinerary use",
  };
}
