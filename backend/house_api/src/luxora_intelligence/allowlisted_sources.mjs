/**
 * Authorized public sources for Luxora destination research.
 * No bypass of access controls. No unauthorized scraping.
 * Sentiment ≠ operational fact.
 */

export const SOURCE_POLICY = {
  schema: "luxora_intelligence_source_policy_v1",
  respectRobotsTxt: true,
  noAccessBypass: true,
  noFabricatedReviews: true,
  individualOpinionIsNotFact: true,
  preferPrimaryOperationalSources: true,
};

/** Official / tourism-authority style sources (research allowlist). */
export const DESTINATION_SOURCE_ALLOWLIST = {
  orlando: [
    {
      id: "visitorlando",
      name: "Visit Orlando",
      url: "https://www.visitorlando.com/",
      kind: "tourism_authority",
      use: ["attractions", "events", "neighborhoods"],
    },
    {
      id: "visitorlando_things",
      name: "Visit Orlando — Things to Do",
      url: "https://www.visitorlando.com/things-to-do/",
      kind: "tourism_authority",
      use: ["attractions", "experiences"],
    },
    {
      id: "city_orlando",
      name: "City of Orlando",
      url: "https://www.orlando.gov/",
      kind: "official",
      use: ["events", "parks"],
    },
    {
      id: "orlando_weekly",
      name: "Orlando Weekly",
      url: "https://www.orlandoweekly.com/",
      kind: "local_publication",
      use: ["dining", "culture", "community"],
    },
    {
      id: "orlando_sentinel_travel",
      name: "Orlando Sentinel — Travel",
      url: "https://www.orlandosentinel.com/travel/",
      kind: "local_publication",
      use: ["travel", "day_trips"],
    },
    {
      id: "visit_florida_orlando",
      name: "VISIT FLORIDA — Orlando",
      url: "https://www.visitflorida.com/places-to-go/central/orlando/",
      kind: "state_tourism",
      use: ["attractions", "regions"],
    },
    {
      id: "fl_state_parks_wekiwa",
      name: "Florida State Parks — Wekiwa Springs",
      url: "https://www.floridastateparks.org/parks-and-trails/wekiwa-springs-state-park",
      kind: "official_state_park",
      use: ["springs", "outdoors"],
    },
    {
      id: "reddit_r_orlando_public",
      name: "Reddit r/orlando (public listing)",
      url: "https://www.reddit.com/r/orlando/",
      kind: "community_discussion",
      use: ["sentiment", "local_tips"],
      note: "Public community discussion — individual opinions ≠ operational facts",
    },
    {
      id: "winter_park_city",
      name: "City of Winter Park",
      url: "https://cityofwinterpark.org/",
      kind: "municipal_official",
      use: ["parks", "neighborhoods", "events"],
    },
    {
      id: "mountdora",
      name: "Mount Dora",
      url: "https://www.mountdora.com/",
      kind: "tourism_authority",
      use: ["regional_excursion", "historic"],
    },
  ],
  miami: [
    {
      id: "miamiandbeaches",
      name: "Greater Miami Convention & Visitors Bureau",
      url: "https://www.miamiandbeaches.com/",
      kind: "tourism_authority",
      use: ["attractions", "events", "dining"],
    },
    {
      id: "miamiandbeaches_things",
      name: "Miami — Things to Do",
      url: "https://www.miamiandbeaches.com/things-to-do",
      kind: "tourism_authority",
      use: ["attractions"],
    },
    {
      id: "miami_new_times",
      name: "Miami New Times",
      url: "https://www.miaminewtimes.com/",
      kind: "local_publication",
      use: ["dining", "culture", "sentiment"],
    },
  ],
  "florida-keys": [
    {
      id: "fla-keys",
      name: "The Florida Keys & Key West",
      url: "https://www.fla-keys.com/",
      kind: "tourism_authority",
      use: ["attractions", "events"],
    },
    {
      id: "fla-keys-things",
      name: "Florida Keys — Things to Do",
      url: "https://www.fla-keys.com/things-to-do/",
      kind: "tourism_authority",
      use: ["attractions"],
    },
  ],
  "tampa-bay": [
    {
      id: "visittampabay",
      name: "Visit Tampa Bay",
      url: "https://www.visittampabay.com/",
      kind: "tourism_authority",
      use: ["attractions", "events"],
    },
    {
      id: "tampabay_times_food",
      name: "Tampa Bay Times",
      url: "https://www.tampabay.com/",
      kind: "local_publication",
      use: ["dining", "sentiment"],
    },
  ],
  "st-augustine": [
    {
      id: "floridashistoriccoast",
      name: "Florida's Historic Coast",
      url: "https://www.floridashistoriccoast.com/",
      kind: "tourism_authority",
      use: ["attractions", "events"],
    },
    {
      id: "staug_things",
      name: "St. Augustine — Things to Do",
      url: "https://www.floridashistoriccoast.com/things-to-do/",
      kind: "tourism_authority",
      use: ["attractions", "historic"],
    },
    {
      id: "staugustine_record",
      name: "The St. Augustine Record",
      url: "https://www.staugustine.com/",
      kind: "local_publication",
      use: ["dining", "culture", "sentiment"],
    },
  ],
  naples: [
    {
      id: "paradisecoast",
      name: "Paradise Coast",
      url: "https://www.paradisecoast.com/",
      kind: "tourism_authority",
      use: ["attractions", "events"],
    },
    {
      id: "paradisecoast_things",
      name: "Paradise Coast — Things to Do",
      url: "https://www.paradisecoast.com/things-to-do/",
      kind: "tourism_authority",
      use: ["attractions"],
    },
    {
      id: "naples_daily_news",
      name: "Naples Daily News",
      url: "https://www.naplesnews.com/",
      kind: "local_publication",
      use: ["dining", "culture", "sentiment"],
    },
  ],
  "destin-30a": [
    {
      id: "visitsouthwalton",
      name: "Visit South Walton",
      url: "https://www.visitsouthwalton.com/",
      kind: "tourism_authority",
      use: ["attractions", "events", "beaches"],
      note: "Primary allowlist — emeraldcoastfl.com returns 403 to research bot",
    },
    {
      id: "visitsouthwalton_things",
      name: "Visit South Walton — Things to Do",
      url: "https://www.visitsouthwalton.com/things-to-do/",
      kind: "tourism_authority",
      use: ["attractions", "beaches"],
    },
    {
      id: "wiki_destin",
      name: "Wikipedia — Destin, Florida",
      url: "https://en.wikipedia.org/wiki/Destin,_Florida",
      kind: "public_encyclopedia",
      use: ["geography", "attractions"],
    },
    {
      id: "wiki_south_walton",
      name: "Wikipedia — South Walton",
      url: "https://en.wikipedia.org/wiki/South_Walton,_Florida",
      kind: "public_encyclopedia",
      use: ["geography", "30A"],
    },
    {
      id: "nwfdailynews",
      name: "Northwest Florida Daily News",
      url: "https://www.nwfdailynews.com/",
      kind: "local_publication",
      use: ["dining", "local", "sentiment"],
    },
  ],
  vegas: [
    {
      id: "visitlasvegas",
      name: "Las Vegas Convention and Visitors Authority",
      url: "https://www.visitlasvegas.com/",
      kind: "tourism_authority",
      use: ["attractions", "events"],
    },
    {
      id: "vegas_things",
      name: "Las Vegas — Things to Do",
      url: "https://www.visitlasvegas.com/things-to-do/",
      kind: "tourism_authority",
      use: ["attractions"],
    },
    {
      id: "las_vegas_review_journal",
      name: "Las Vegas Review-Journal",
      url: "https://www.reviewjournal.com/",
      kind: "local_publication",
      use: ["dining", "culture", "sentiment"],
    },
  ],
  nyc: [
    {
      id: "wiki_tourism_nyc",
      name: "Wikipedia — Tourism in New York City",
      url: "https://en.wikipedia.org/wiki/Tourism_in_New_York_City",
      kind: "public_encyclopedia",
      use: ["attractions", "geography"],
      note: "nycgo.com fetch failed from research host — encyclopedia + pubs as primary",
    },
    {
      id: "centralparknyc",
      name: "Central Park Conservancy",
      url: "https://www.centralparknyc.org/",
      kind: "park_authority",
      use: ["parks", "outdoors"],
    },
    {
      id: "timeout_nyc",
      name: "Time Out New York — Things to Do",
      url: "https://www.timeout.com/newyork/things-to-do",
      kind: "local_publication",
      use: ["culture", "dining", "sentiment"],
    },
    {
      id: "gothamist",
      name: "Gothamist",
      url: "https://gothamist.com/",
      kind: "local_publication",
      use: ["dining", "culture", "sentiment"],
    },
    {
      id: "wiki_central_park",
      name: "Wikipedia — Central Park",
      url: "https://en.wikipedia.org/wiki/Central_Park",
      kind: "public_encyclopedia",
      use: ["parks"],
    },
  ],
};

/** Self-directed research question templates — examples, not a fixed forever list. */
export function seedResearchQuestions(cityId, cityName) {
  return [
    {
      question: `What restaurants do ${cityName} residents consistently recommend beyond tourist corridors?`,
      category: "dining",
      priority: cityId === "orlando" ? 1 : 3,
    },
    {
      question: `Which attractions in ${cityName} are frequently described as overrated vs worth the expense for families?`,
      category: "attractions",
      priority: 2,
    },
    {
      question: `What exceptional rainy-day experiences exist in ${cityName}?`,
      category: "weather_alternatives",
      priority: 2,
    },
    {
      question: `What experiences in ${cityName} work well without a rental car?`,
      category: "transport",
      priority: 3,
    },
    {
      question: `Which overlooked romantic or quiet local experiences are missing from conventional ${cityName} guides?`,
      category: "hidden_gems",
      priority: cityId === "orlando" ? 1 : 4,
    },
  ];
}

export function seedDeficiencies(cityId) {
  return [
    {
      subject: "local_restaurant_expertise_beyond_catalog",
      detail:
        "Need corroborated local dining favorites distinct from generic tourist lists",
      severity: "high",
    },
    {
      subject: "operational_hours_freshness",
      detail:
        "Opening hours and closures require primary-source verification before itinerary present",
      severity: "high",
    },
    {
      subject: "hidden_gem_coverage",
      detail:
        "Catalog may under-represent underrated local experiences; discovery required",
      severity: "medium",
    },
    {
      subject: "sentiment_vs_tourist_trap",
      detail:
        "Distinguish popularity from quality; flag recurring complaint patterns",
      severity: "medium",
    },
  ].map((d) => ({ ...d, cityId }));
}
